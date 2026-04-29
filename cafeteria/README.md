# Sistema de Gestión Cafetería

Stack: Angular 17 + Django 4.2 + MySQL

## Requisitos previos

- Python 3.11+
- Node.js 18+ y npm
- MySQL 8.0 (MySQL Workbench)
- VS Code

## Inicio rápido

### 1. Base de datos MySQL
Ejecuta en MySQL Workbench:
```sql
CREATE DATABASE cafeteria_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'cafeteria_user'@'localhost' IDENTIFIED BY 'cafeteria2024';
GRANT ALL PRIVILEGES ON cafeteria_db.* TO 'cafeteria_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend Django
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data        # carga datos iniciales
python manage.py runserver
```

### 3. Frontend Angular
```bash
cd frontend
npm install
ng serve
```

## Acceso
- Frontend: http://localhost:4200
- Backend API: http://localhost:8000/api/
- Admin Django: http://localhost:8000/admin/

## Usuarios de prueba (creados con seed_data)
| Usuario     | Contraseña   | Rol    | Sucursal  |
|-------------|-------------|--------|-----------|
| admin       | admin123    | Admin  | Todas     |
| cajero1     | cajero123   | Cajero | Centro    |
| cajero2     | cajero123   | Cajero | Sur       |
| stock1      | stock123    | Stock  | Centro    |
