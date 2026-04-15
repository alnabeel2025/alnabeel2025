-- ============================================
-- POS & Delivery Balance Management System
-- Database Schema
-- ============================================

-- إنشاء قاعدة البيانات
CREATE DATABASE IF NOT EXISTS pos_delivery_system;
USE pos_delivery_system;

-- ============================================
-- 1. جدول الفروع (Branches)
-- ============================================
CREATE TABLE branches (
    id INT PRIMARY KEY AUTO_INCREMENT,
    branch_name VARCHAR(100) NOT NULL,
    branch_code VARCHAR(20) UNIQUE,
    address TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- 2. جدول نقاط البيع (POS)
-- ============================================
CREATE TABLE pos_terminals (
    id INT PRIMARY KEY AUTO_INCREMENT,
    branch_id INT NOT NULL,
    pos_number VARCHAR(50) NOT NULL,
    pos_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    UNIQUE KEY unique_pos_per_branch (branch_id, pos_number)
);

-- ============================================
-- 3. جدول أقسام التوصيل (Delivery Departments)
-- ============================================
CREATE TABLE delivery_departments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    branch_id INT NOT NULL,
    department_name VARCHAR(100) DEFAULT 'قسم التوصيل',
    manager_name VARCHAR(100),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    UNIQUE KEY unique_delivery_per_branch (branch_id)
);

-- ============================================
-- 4. جدول السائقين (Drivers)
-- ============================================
CREATE TABLE drivers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    branch_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    employee_code VARCHAR(50),
    phone VARCHAR(20),
    license_number VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
    UNIQUE KEY unique_driver_per_branch (branch_id, employee_code)
);

-- ============================================
-- 5. جدول المستخدمين (Users)
-- ============================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    role ENUM('admin', 'pos_user', 'delivery_user') NOT NULL,
    branch_id INT,
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE SET NULL,
    INDEX idx_role (role),
    INDEX idx_branch (branch_id)
);

-- ============================================
-- 6. جدول الموازنات (Balances)
-- ============================================
CREATE TABLE balances (
    id INT PRIMARY KEY AUTO_INCREMENT,
    type ENUM('POS', 'DELIVERY') NOT NULL,
    user_id INT NOT NULL,
    branch_id INT NOT NULL,
    pos_id INT NULL,
    driver_id INT NULL,
    balance_number VARCHAR(50) NOT NULL,
    sequence_number VARCHAR(50),
    balance_date DATE NOT NULL,
    
    -- مبالغ البطاقات (لـ POS)
    mada_amount DECIMAL(15, 2) DEFAULT 0.00,
    visa_amount DECIMAL(15, 2) DEFAULT 0.00,
    master_amount DECIMAL(15, 2) DEFAULT 0.00,
    gcc_network_amount DECIMAL(15, 2) DEFAULT 0.00,
    
    -- المبلغ النقدي (للتوصيل)
    cash_amount DECIMAL(15, 2) DEFAULT 0.00,
    
    -- إجمالي المبلغ
    total_amount DECIMAL(15, 2) GENERATED ALWAYS AS (
        mada_amount + visa_amount + master_amount + gcc_network_amount + cash_amount
    ) STORED,
    
    notes TEXT,
    status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    verified_by INT NULL,
    verified_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE RESTRICT,
    FOREIGN KEY (pos_id) REFERENCES pos_terminals(id) ON DELETE SET NULL,
    FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL,
    
    -- منع تكرار نفس الموازنة
    UNIQUE KEY unique_balance_per_driver_per_day (driver_id, balance_date, balance_number),
    UNIQUE KEY unique_balance_per_pos_per_day (pos_id, balance_date, balance_number),
    
    INDEX idx_type (type),
    INDEX idx_branch (branch_id),
    INDEX idx_date (balance_date),
    INDEX idx_status (status)
);

-- ============================================
-- 7. جدول سجل التعديلات (Audit Log)
-- ============================================
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action_type ENUM('CREATE', 'UPDATE', 'DELETE', 'VERIFY', 'REJECT') NOT NULL,
    table_name VARCHAR(50) NOT NULL,
    record_id INT NOT NULL,
    old_values JSON NULL,
    new_values JSON NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_table (table_name),
    INDEX idx_created (created_at)
);

-- ============================================
-- 8. جدول اختلافات الموازنات (Balance Discrepancies)
-- ============================================
CREATE TABLE balance_discrepancies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    balance_id INT NOT NULL,
    discrepancy_type ENUM('AMOUNT_MISMATCH', 'DUPLICATE_ENTRY', 'MISSING_ENTRY') NOT NULL,
    description TEXT,
    expected_amount DECIMAL(15, 2),
    actual_amount DECIMAL(15, 2),
    difference DECIMAL(15, 2),
    status ENUM('open', 'resolved', 'ignored') DEFAULT 'open',
    resolved_by INT NULL,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (balance_id) REFERENCES balances(id) ON DELETE CASCADE,
    FOREIGN KEY (resolved_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_balance (balance_id)
);

-- ============================================
-- بيانات تجريبية (Sample Data)
-- ============================================

-- إدخال فروع تجريبية
INSERT INTO branches (branch_name, branch_code, address, phone, email) VALUES
('الفرع الرئيسي - الرياض', 'BR001', 'شارع الملك فهد، الرياض', '+966111234567', 'riyadh@company.com'),
('فرع جدة', 'BR002', 'شارع التحلية، جدة', '+966121234567', 'jeddah@company.com'),
('فرع الدمام', 'BR003', 'شارع الأمير محمد، الدمام', '+966131234567', 'dammam@company.com');

-- إدخال نقاط بيع
INSERT INTO pos_terminals (branch_id, pos_number, pos_name) VALUES
(1, 'POS001', 'نقطة بيع 1 - الرياض'),
(1, 'POS002', 'نقطة بيع 2 - الرياض'),
(2, 'POS003', 'نقطة بيع 1 - جدة'),
(3, 'POS004', 'نقطة بيع 1 - الدمام');

-- إدخال أقسام توصيل
INSERT INTO delivery_departments (branch_id, department_name, manager_name, phone) VALUES
(1, 'قسم التوصيل - الرياض', 'أحمد محمد', '+966501234567'),
(2, 'قسم التوصيل - جدة', 'سعيد علي', '+966502234567'),
(3, 'قسم التوصيل - الدمام', 'خالد عمر', '+966503234567');

-- إدخال سائقين
INSERT INTO drivers (branch_id, name, employee_code, phone, license_number) VALUES
(1, 'محمد عبدالله', 'DRV001', '+966501111111', 'LIC123456'),
(1, 'فهد سعد', 'DRV002', '+966502222222', 'LIC123457'),
(2, 'عمر حسن', 'DRV003', '+966503333333', 'LIC123458'),
(3, 'ياسر محمود', 'DRV004', '+966504444444', 'LIC123459');

-- إدخال مستخدمين (كلمات المرور مشفرة بـ bcrypt)
-- كلمة المرور الافتراضية: admin123 / pos123 / delivery123
INSERT INTO users (name, username, password_hash, email, role, branch_id) VALUES
('مدير النظام', 'admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@company.com', 'admin', NULL),
('موظف POS - الرياض', 'pos_user1', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'pos1@company.com', 'pos_user', 1),
('موظف توصيل - الرياض', 'delivery_user1', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'del1@company.com', 'delivery_user', 1),
('موظف توصيل - جدة', 'delivery_user2', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'del2@company.com', 'delivery_user', 2);

-- إدخال موازنات تجريبية
INSERT INTO balances (type, user_id, branch_id, pos_id, driver_id, balance_number, sequence_number, balance_date, mada_amount, visa_amount, master_amount, gcc_network_amount, cash_amount, notes) VALUES
('POS', 2, 1, 1, NULL, 'BAL001', 'SEQ001', '2025-01-15', 5000.00, 2000.00, 1500.00, 500.00, 0.00, 'موازنة نقطة بيع الرياض 1'),
('DELIVERY', 3, 1, NULL, 1, 'BAL002', 'SEQ002', '2025-01-15', 0.00, 0.00, 0.00, 0.00, 3500.00, 'موازنة سائق محمد عبدالله'),
('DELIVERY', 3, 1, NULL, 2, 'BAL003', 'SEQ003', '2025-01-15', 0.00, 0.00, 0.00, 0.00, 2800.00, 'موازنة سائق فهد سعد');
