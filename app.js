// ==================== APP STATE & INITIALIZATION ====================
let state = {
    user: null, // { name: 'Vijay Mahes', email: 'vijaymahes9080@gmail.com' }
    tier: 'free', // 'free' or 'premium'
    currentFolderId: 'root',
    folders: [
        { id: 'f-1', name: 'Work Documents', parentId: 'root', dateAdded: '2026-06-20' },
        { id: 'f-2', name: 'Images & Photos', parentId: 'root', dateAdded: '2026-06-21' }
    ],
    files: [
        { id: 'fi-1', name: 'Resume_2026.pdf', size: '1.2 MB', type: 'application/pdf', folderId: 'f-1', dateAdded: '2026-06-22' },
        { id: 'fi-2', name: 'Project_Design_Mockup.png', size: '4.8 MB', type: 'image/png', folderId: 'f-2', dateAdded: '2026-06-23' }
    ],
    payments: []
};

// Load state from LocalStorage if exists
function loadState() {
    const savedState = localStorage.getItem('filespace_state');
    if (savedState) {
        try {
            state = JSON.parse(savedState);
        } catch (e) {
            console.error("Error parsing saved state", e);
        }
    }
}

// Save state to LocalStorage
function saveState() {
    localStorage.setItem('filespace_state', JSON.stringify(state));
}

// Helper to generate IDs
function generateId() {
    return Math.random().toString(36).substring(2, 9);
}

// ==================== DOM ELEMENTS ====================
const authScreen = document.getElementById('auth-screen');
const appDashboard = document.getElementById('app-dashboard');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const authBtn = document.getElementById('auth-btn');
const nameGroup = document.getElementById('name-group');
const switchLink = document.getElementById('switch-link');
const switchText = document.getElementById('switch-text');

const sidebarMenu = document.querySelectorAll('.menu-item');
const contentPanels = document.querySelectorAll('.content-panel');

const userNameDisplay = document.getElementById('user-name');
const userEmailDisplay = document.getElementById('user-email');
const avatarDisplay = document.querySelector('.avatar');
const logoutBtn = document.getElementById('logout-btn');

const filesList = document.getElementById('files-list');
const emptyState = document.getElementById('empty-state');
const breadcrumbs = document.getElementById('breadcrumbs');
const searchInput = document.getElementById('search-input');

const tierBadge = document.getElementById('tier-badge');
const fileCountText = document.getElementById('file-count-text');
const storageProgressBar = document.getElementById('storage-progress');

const newFolderBtn = document.getElementById('new-folder-btn');
const uploadFileBtn = document.getElementById('upload-file-btn');
const btnUpgradeTop = document.getElementById('btn-upgrade-top');
const btnUpgradePlan = document.getElementById('btn-upgrade-plan');
const btnFreePlan = document.getElementById('btn-free-plan');

// Modals
const stripeModal = document.getElementById('stripe-modal');
const folderModal = document.getElementById('folder-modal');
const fileModal = document.getElementById('file-modal');
const folderForm = document.getElementById('folder-form');
const folderNameInput = document.getElementById('folder-name');
const dragDropZone = document.getElementById('drag-drop-zone');
const fileInputField = document.getElementById('file-input-field');
const uploadRunningUi = document.getElementById('upload-running-ui');
const uploadingFileName = document.getElementById('uploading-file-name');
const uploadingFilePct = document.getElementById('uploading-file-pct');
const uploadingFileProgress = document.getElementById('uploading-file-progress');

const paymentForm = document.getElementById('payment-form');
const cardHolder = document.getElementById('card-holder');
const cardNumber = document.getElementById('card-number');
const cardExpiry = document.getElementById('card-expiry');
const cardCvc = document.getElementById('card-cvc');
const payBtn = document.getElementById('pay-btn');
const payBtnText = document.getElementById('pay-btn-text');
const payLoader = document.getElementById('pay-loader');

const paymentsList = document.getElementById('payments-list');
const noPaymentsState = document.getElementById('no-payments-state');

let isSignUp = false;

// ==================== AUTH LOGIC ====================
function initAuth() {
    loadState();
    if (state.user) {
        showDashboard();
    } else {
        showAuth();
    }
}

function showAuth() {
    authScreen.style.display = 'flex';
    appDashboard.style.display = 'none';
}

function showDashboard() {
    authScreen.style.display = 'none';
    appDashboard.style.display = 'grid';
    
    // Update user profile display
    userNameDisplay.textContent = state.user.name;
    userEmailDisplay.textContent = state.user.email;
    
    // Create Avatar Initials
    const initials = state.user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
    avatarDisplay.textContent = initials || 'VM';
    
    // Update Stripe Card Holder default
    cardHolder.value = state.user.name;

    updateStorageUsage();
    renderExplorer();
    renderPayments();
}

switchLink.addEventListener('click', (e) => {
    e.preventDefault();
    isSignUp = !isSignUp;
    if (isSignUp) {
        authTitle.textContent = "Create Account";
        authSubtitle.textContent = "Start your secure storage journey today";
        nameGroup.style.display = 'block';
        document.getElementById('username').required = true;
        authBtn.textContent = "Sign Up";
        switchText.textContent = "Already have an account?";
        switchLink.textContent = "Sign In";
    } else {
        authTitle.textContent = "Welcome Back";
        authSubtitle.textContent = "Login to access your secure storage space";
        nameGroup.style.display = 'none';
        document.getElementById('username').required = false;
        authBtn.textContent = "Sign In";
        switchText.textContent = "New to FileSpace?";
        switchLink.textContent = "Create an account";
    }
});

authForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailVal = document.getElementById('email').value;
    const nameVal = isSignUp ? document.getElementById('username').value : 'Vijay Mahes';
    
    state.user = {
        name: nameVal || 'Vijay Mahes',
        email: emailVal
    };
    saveState();
    showDashboard();
});

logoutBtn.addEventListener('click', () => {
    state.user = null;
    saveState();
    showAuth();
});

// ==================== NAVIGATION TAB LOGIC ====================
sidebarMenu.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const tab = item.getAttribute('data-tab');
        
        sidebarMenu.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        
        contentPanels.forEach(panel => {
            if (panel.id === `panel-${tab}`) {
                panel.style.display = 'flex';
            } else {
                panel.style.display = 'none';
            }
        });

        if (tab === 'files') {
            renderExplorer();
        } else if (tab === 'payments') {
            renderPayments();
        }
    });
});

// ==================== EXPLORER / STORAGE STORAGE LOGIC ====================

function updateStorageUsage() {
    const totalFilesCount = state.files.length;
    
    if (state.tier === 'premium') {
        tierBadge.textContent = 'Pro Member';
        tierBadge.className = 'badge badge-premium';
        btnUpgradeTop.style.display = 'none';
        btnUpgradePlan.textContent = 'Current Plan';
        btnUpgradePlan.disabled = true;
        btnUpgradePlan.className = 'btn btn-secondary btn-block active-plan';
        
        fileCountText.innerHTML = `<strong>${totalFilesCount} files</strong> uploaded (Unlimited tier)`;
        storageProgressBar.style.width = '100%';
        storageProgressBar.style.background = 'var(--accent)';
    } else {
        tierBadge.textContent = 'Free Tier';
        tierBadge.className = 'badge badge-free';
        btnUpgradeTop.style.display = 'flex';
        btnUpgradePlan.textContent = 'Upgrade to Pro';
        btnUpgradePlan.disabled = false;
        btnUpgradePlan.className = 'btn btn-primary btn-block';
        
        fileCountText.innerHTML = `<strong>${totalFilesCount}/5 files</strong> used. Subscribe to Premium for unlimited storage.`;
        const percentage = Math.min((totalFilesCount / 5) * 100, 100);
        storageProgressBar.style.width = `${percentage}%`;
        
        if (totalFilesCount >= 5) {
            storageProgressBar.style.background = 'var(--danger)';
        } else {
            storageProgressBar.style.background = 'var(--primary-gradient)';
        }
    }
}

function renderBreadcrumbs() {
    breadcrumbs.innerHTML = '';
    
    // Add Root link
    const rootSpan = document.createElement('span');
    rootSpan.className = 'breadcrumb-item';
    rootSpan.textContent = 'Root';
    rootSpan.setAttribute('data-folder-id', 'root');
    rootSpan.addEventListener('click', () => {
        state.currentFolderId = 'root';
        saveState();
        renderExplorer();
    });
    breadcrumbs.appendChild(rootSpan);

    if (state.currentFolderId !== 'root') {
        // Find parents
        const path = [];
        let curId = state.currentFolderId;
        while (curId && curId !== 'root') {
            const folder = state.folders.find(f => f.id === curId);
            if (folder) {
                path.unshift(folder);
                curId = folder.parentId;
            } else {
                break;
            }
        }

        path.forEach(folder => {
            const span = document.createElement('span');
            span.className = 'breadcrumb-item';
            span.textContent = folder.name;
            span.setAttribute('data-folder-id', folder.id);
            span.addEventListener('click', () => {
                state.currentFolderId = folder.id;
                saveState();
                renderExplorer();
            });
            breadcrumbs.appendChild(span);
        });
    }
}

function getIconClass(fileName, type) {
    if (type.startsWith('image/')) return 'fa-regular fa-file-image';
    if (type === 'application/pdf') return 'fa-regular fa-file-pdf';
    if (fileName.endsWith('.zip') || fileName.endsWith('.rar')) return 'fa-regular fa-file-zipper';
    return 'fa-regular fa-file';
}

function deleteFile(fileId, e) {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this file?")) {
        state.files = state.files.filter(f => f.id !== fileId);
        saveState();
        updateStorageUsage();
        renderExplorer();
    }
}

function deleteFolder(folderId, e) {
    e.stopPropagation();
    if (confirm("Deleting this folder will delete all subfolders and files inside it. Proceed?")) {
        // Simple recursive cleanup
        function clean(fId) {
            state.files = state.files.filter(fi => fi.folderId !== fId);
            const childFolders = state.folders.filter(fo => fo.parentId === fId);
            childFolders.forEach(cf => clean(cf.id));
            state.folders = state.folders.filter(fo => fo.id !== fId);
        }
        clean(folderId);
        saveState();
        updateStorageUsage();
        renderExplorer();
    }
}

function renderExplorer() {
    renderBreadcrumbs();
    
    const query = searchInput.value.toLowerCase().trim();
    
    // Filter folders and files
    let filteredFolders = [];
    let filteredFiles = [];

    if (query !== '') {
        // Global search
        filteredFolders = state.folders.filter(f => f.name.toLowerCase().includes(query));
        filteredFiles = state.files.filter(f => f.name.toLowerCase().includes(query));
    } else {
        // Location-specific folder view
        filteredFolders = state.folders.filter(f => f.parentId === state.currentFolderId);
        filteredFiles = state.files.filter(f => f.folderId === state.currentFolderId);
    }

    filesList.innerHTML = '';
    
    if (filteredFolders.length === 0 && filteredFiles.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }
    
    emptyState.style.display = 'none';

    // Render folders
    filteredFolders.forEach(folder => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div class="file-item-name">
                    <i class="fa-solid fa-folder"></i>
                    <span>${folder.name}</span>
                </div>
            </td>
            <td>Folder</td>
            <td>—</td>
            <td>${folder.dateAdded || 'N/A'}</td>
            <td>
                <div class="row-actions">
                    <button class="action-icon-btn delete-btn" title="Delete Folder"><i class="fa-regular fa-trash-can"></i></button>
                </div>
            </td>
        `;
        
        row.querySelector('.delete-btn').addEventListener('click', (e) => deleteFolder(folder.id, e));
        row.addEventListener('click', () => {
            state.currentFolderId = folder.id;
            searchInput.value = ''; // clear search when navigating
            saveState();
            renderExplorer();
        });
        
        filesList.appendChild(row);
    });

    // Render files
    filteredFiles.forEach(file => {
        const row = document.createElement('tr');
        const iconClass = getIconClass(file.name, file.type);
        row.innerHTML = `
            <td>
                <div class="file-item-name">
                    <i class="${iconClass}"></i>
                    <span>${file.name}</span>
                </div>
            </td>
            <td>${file.type.split('/')[1]?.toUpperCase() || 'File'}</td>
            <td>${file.size}</td>
            <td>${file.dateAdded}</td>
            <td>
                <div class="row-actions">
                    <a href="#" class="action-icon-btn download-btn" title="Download File"><i class="fa-solid fa-download"></i></a>
                    <button class="action-icon-btn delete-btn" title="Delete File"><i class="fa-regular fa-trash-can"></i></button>
                </div>
            </td>
        `;
        
        row.querySelector('.download-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            alert(`Simulating file download for: ${file.name}`);
        });
        row.querySelector('.delete-btn').addEventListener('click', (e) => deleteFile(file.id, e));
        
        filesList.appendChild(row);
    });
}

// Search input handler
searchInput.addEventListener('input', renderExplorer);

// ==================== POPUPS / MODALS LOGIC ====================

// Close modal handlers
document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => {
        const modalId = btn.getAttribute('data-close');
        document.getElementById(modalId).style.display = 'none';
    });
});

// Create Folder modal trigger
newFolderBtn.addEventListener('click', () => {
    folderModal.style.display = 'flex';
    folderNameInput.value = '';
    folderNameInput.focus();
});

// Create Folder submission
folderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const folderName = folderNameInput.value.trim();
    if (folderName) {
        state.folders.push({
            id: 'f-' + generateId(),
            name: folderName,
            parentId: state.currentFolderId,
            dateAdded: new Date().toISOString().split('T')[0]
        });
        saveState();
        folderModal.style.display = 'none';
        renderExplorer();
    }
});

// Upload File modal trigger
uploadFileBtn.addEventListener('click', () => {
    // Check storage limits first
    if (state.tier === 'free' && state.files.length >= 5) {
        openStripeModal();
        return;
    }
    fileModal.style.display = 'flex';
    dragDropZone.style.display = 'flex';
    uploadRunningUi.style.display = 'none';
    fileInputField.value = '';
});

// Open stripe modal
function openStripeModal() {
    stripeModal.style.display = 'flex';
    cardNumber.value = '';
    cardExpiry.value = '';
    cardCvc.value = '';
    payBtn.disabled = false;
    payBtnText.style.display = 'inline';
    payLoader.style.display = 'none';
}

// Drag & drop file selector trigger
dragDropZone.addEventListener('click', () => {
    fileInputField.click();
});

// Browse input file selection
fileInputField.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
        processUpload(e.target.files[0]);
    }
});

// Drag and drop events
dragDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dragDropZone.classList.add('dragover');
});

dragDropZone.addEventListener('dragleave', () => {
    dragDropZone.classList.remove('dragover');
});

dragDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dragDropZone.classList.remove('dragover');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processUpload(e.dataTransfer.files[0]);
    }
});

// Upload simulation
function processUpload(file) {
    dragDropZone.style.display = 'none';
    uploadRunningUi.style.display = 'block';
    
    uploadingFileName.textContent = file.name;
    uploadingFilePct.textContent = '0%';
    uploadingFileProgress.style.width = '0%';

    let progress = 0;
    const interval = setInterval(() => {
        progress += 10;
        uploadingFilePct.textContent = `${progress}%`;
        uploadingFileProgress.style.width = `${progress}%`;

        if (progress >= 100) {
            clearInterval(interval);
            
            // Add file to list
            const fileSizeFormatted = file.size > 1024 * 1024 
                ? (file.size / (1024 * 1024)).toFixed(1) + ' MB' 
                : (file.size / 1024).toFixed(0) + ' KB';

            state.files.push({
                id: 'fi-' + generateId(),
                name: file.name,
                size: fileSizeFormatted,
                type: file.type || 'application/octet-stream',
                folderId: state.currentFolderId,
                dateAdded: new Date().toISOString().split('T')[0]
            });
            
            saveState();
            updateStorageUsage();
            
            setTimeout(() => {
                fileModal.style.display = 'none';
                renderExplorer();
            }, 300);
        }
    }, 150);
}

// Upgrade click handlers
btnUpgradeTop.addEventListener('click', openStripeModal);
btnUpgradePlan.addEventListener('click', openStripeModal);

// Card number auto-spacing
cardNumber.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let matches = value.match(/\d{4,16}/g);
    let match = matches && matches[0] || '';
    let parts = [];

    for (let i=0, len=match.length; i<len; i+=4) {
        parts.push(match.substring(i, i+4));
    }

    if (parts.length > 0) {
        e.target.value = parts.join(' ');
    } else {
        e.target.value = value;
    }
});

// Expiry date auto-slash
cardExpiry.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (value.length > 2) {
        e.target.value = value.substring(0, 2) + '/' + value.substring(2, 4);
    } else {
        e.target.value = value;
    }
});

// stripe payment submission
paymentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    payBtn.disabled = true;
    payBtnText.style.display = 'none';
    payLoader.style.display = 'inline-block';
    
    // Simulate API delay
    setTimeout(() => {
        state.tier = 'premium';
        
        // Add invoice
        const invoiceId = 'in_' + generateId();
        state.payments.unshift({
            id: invoiceId,
            date: new Date().toISOString().split('T')[0],
            plan: 'Pro Storage (Monthly)',
            amount: '$9.00',
            status: 'Paid'
        });
        
        saveState();
        updateStorageUsage();
        
        stripeModal.style.display = 'none';
        alert("Payment successful! You are now a Pro Member.");
        
        // Force rendering in case they are looking at dashboard
        renderExplorer();
        renderPayments();
    }, 2000);
});

// ==================== PAYMENTS LOGIC ====================
function renderPayments() {
    paymentsList.innerHTML = '';
    
    if (state.payments.length === 0) {
        noPaymentsState.style.display = 'flex';
        return;
    }

    noPaymentsState.style.display = 'none';
    
    state.payments.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><code>${payment.id}</code></td>
            <td>${payment.date}</td>
            <td>${payment.plan}</td>
            <td>${payment.amount}</td>
            <td><span class="badge badge-success">${payment.status}</span></td>
        `;
        paymentsList.appendChild(row);
    });
}

// Start Application Auth checks
initAuth();
