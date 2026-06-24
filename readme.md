# 🚀 FileSpace — Secure Laravel Cloud Storage & Multi-Tenant File Manager

**FileSpace** is a premium, secure, self-hosted file management system built on Laravel. Think of it as a personal, mini Google Drive or Dropbox with built-in multi-tenancy support, user subscription plans, and secure link sharing.

---

## 📸 Application Showcases

Here is a preview of the high-fidelity user interface built for this application:

| 📂 File Explorer Dashboard | 💳 Stripe Subscription Checkout |
|:---:|:---:|
| ![File Explorer](screenshots/dashboard_preview.png) | ![Stripe Checkout](screenshots/payment_preview.png) |
| *Create folders, drag & drop files, and navigate seamlessly.* | *Secure Stripe integration limiting uploads or unlocking premium features.* |

---

## ✨ Key Features

- 👥 **True Multi-Tenancy**: Registered users have their own secure workspace. They can only see and manage their own files and folders, while the Admin user retains full overview access.
- 🔒 **UUID-Masked URLs**: Direct file links are hidden. Files are downloaded securely via unique UUID endpoints, preventing unauthorized resource exposure.
- ⚡ **Interactive File Management**: Fully responsive UI supporting folder creation, nested subfolders, and multi-file uploads.
- 💳 **Stripe Subscription Tiers**:
  - **Starter Plan (Free)**: Allows uploading up to **5 files** total.
  - **Pro Plan (Premium)**: Unlocks unlimited uploads through a secure, simulated Stripe card checkout experience.

---

## 🛠️ Tech Stack & Key Libraries

- **Framework**: Laravel 5.5 (PHP 7+)
- **File Management**: Spatie Laravel MediaLibrary (robust attachment handling)
- **Payments**: Stripe PHP library
- **Database**: Eloquent ORM with migrations & seeds pre-configured

---

## 🚀 Getting Started & Local Installation

Follow these steps to run FileSpace on your local environment:

### 1. Prerequisites
Ensure you have **PHP 7.0+**, **Composer**, and a database server (MySQL/MariaDB) installed.

### 2. Clone and Setup
Clone this repository locally, then enter the project folder:
```bash
git clone https://github.com/vijaymahes9080/Laravel-File-Storage_php.git
cd Laravel-File-Storage
```

### 3. Install Dependencies
```bash
composer install
```

### 4. Configure Environment
Copy the example environment file and edit it to fit your database credentials:
```bash
copy .env.example .env
```
*(Note: Be sure to update your database name, username, and Stripe credentials in the newly created `.env` file.)*

### 5. Generate Application Key
```bash
php artisan key:generate
```

### 6. Run Migrations & Seeds
Run the database migrations and seed the default roles/users (this will create your default administrative account):
```bash
php artisan migrate --seed
```

### 7. Start Local Development Server
```bash
php artisan serve
```
Open `http://localhost:8000` in your web browser.

---

## 🔑 Default Credentials

Once the database has been seeded, you can log in using these default administrator credentials:

- 👤 **Email**: `vijaymahes9080@gmail.com`
- 🔑 **Password**: `password`

---

## 📄 License

This project is open-source software licensed under the **MIT license**. Feel free to use, adapt, and build upon it!
