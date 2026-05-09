// State Management using LocalStorage

const DB_KEY = 'employeebook_db';

const initialData = {
    users: [
        {
            id: 'admin-1',
            employeeId: 'ADM001',
            name: 'System Admin',
            email: 'admin@employeebook.com',
            password: 'admin', // Demo only
            role: 'Admin',
            profilePic: null,
            salaryStructure: null
        },
        {
            id: 'emp-1',
            employeeId: 'EMP001',
            name: 'John Doe',
            email: 'john@employeebook.com',
            password: 'password', // Demo only
            role: 'Employee',
            profilePic: null,
            salaryStructure: {
                base: 5000,
                allowances: 1000,
                deductions: 200
            }
        }
    ],
    attendance: [
        // { userId, date: 'YYYY-MM-DD', status: 'Present|Absent|Half-Day', punchIn: 'ISO...', punchOut: 'ISO...' }
    ],
    leaves: [
        // { id, userId, type: 'Sick|Casual|Earned', startDate: 'YYYY-MM-DD', endDate: 'YYYY-MM-DD', reason: '', status: 'Pending|Approved|Rejected' }
    ]
};

export function getDb() {
    const data = localStorage.getItem(DB_KEY);
    if (!data) {
        localStorage.setItem(DB_KEY, JSON.stringify(initialData));
        return initialData;
    }
    return JSON.parse(data);
}

function saveDb(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}

// Auth
export function loginUser(identifier, password) {
    const db = getDb();
    const user = db.users.find(u => 
        (u.email === identifier || u.employeeId === identifier) && u.password === password
    );
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        return user;
    }
    return null;
}

export function getCurrentUser() {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
}

export function logoutUser() {
    localStorage.removeItem('currentUser');
}

// Users
export function getAllEmployees() {
    const db = getDb();
    return db.users.filter(u => u.role === 'Employee');
}

export function saveEmployee(employee) {
    const db = getDb();
    if (employee.id) {
        const index = db.users.findIndex(u => u.id === employee.id);
        if (index > -1) {
            db.users[index] = { ...db.users[index], ...employee };
        }
    } else {
        employee.id = 'emp-' + Date.now();
        employee.role = 'Employee';
        employee.password = employee.password || 'password'; // default password for new
        db.users.push(employee);
    }
    saveDb(db);
    
    // Update current user if editing self
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === employee.id) {
        localStorage.setItem('currentUser', JSON.stringify(db.users.find(u => u.id === employee.id)));
    }
}

export function deleteEmployee(id) {
    const db = getDb();
    db.users = db.users.filter(u => u.id !== id);
    saveDb(db);
}

export function updateProfilePic(userId, base64) {
    const db = getDb();
    const index = db.users.findIndex(u => u.id === userId);
    if (index > -1) {
        db.users[index].profilePic = base64;
        saveDb(db);
        
        const currentUser = getCurrentUser();
        if (currentUser && currentUser.id === userId) {
            localStorage.setItem('currentUser', JSON.stringify(db.users[index]));
        }
    }
}

// Attendance
export function getAttendance(userId, year, month) {
    const db = getDb();
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return db.attendance.filter(a => a.userId === userId && a.date.startsWith(prefix));
}

export function getAllAttendance(date) {
    const db = getDb();
    return db.attendance.filter(a => a.date === date);
}

export function markAttendance(userId, date, status, punchIn = null, punchOut = null) {
    const db = getDb();
    const existingIndex = db.attendance.findIndex(a => a.userId === userId && a.date === date);
    
    const entry = { userId, date, status, punchIn, punchOut };
    if (existingIndex > -1) {
        db.attendance[existingIndex] = { ...db.attendance[existingIndex], ...entry };
    } else {
        db.attendance.push(entry);
    }
    saveDb(db);
}

// Leaves
export function getLeaves(userId) {
    const db = getDb();
    return db.leaves.filter(l => l.userId === userId);
}

export function getAllLeaves() {
    const db = getDb();
    return db.leaves;
}

export function applyLeave(userId, type, startDate, endDate, reason) {
    const db = getDb();
    db.leaves.push({
        id: 'lv-' + Date.now(),
        userId,
        type,
        startDate,
        endDate,
        reason,
        status: 'Pending'
    });
    saveDb(db);
}

export function updateLeaveStatus(leaveId, status) {
    const db = getDb();
    const index = db.leaves.findIndex(l => l.id === leaveId);
    if (index > -1) {
        db.leaves[index].status = status;
        saveDb(db);
    }
}
