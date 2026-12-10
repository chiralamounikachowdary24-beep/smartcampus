const { getAll, getOne, runQuery } = require('../config/sqlite');
const { AppError } = require('../middleware/errorMiddleware');

async function getAllDepartments() {
  return getAll(
    `SELECT d.*,
      (SELECT COUNT(*) FROM students s WHERE s.department_id = d.id) AS student_count,
      (SELECT COUNT(*) FROM faculty f WHERE f.department_id = d.id) AS faculty_count
     FROM departments d
     ORDER BY d.department_name ASC`
  );
}

async function getDepartmentById(id) {
  const dept = await getOne('SELECT * FROM departments WHERE id = ?', [id]);
  if (!dept) {
    throw new AppError('Department not found.', 404);
  }
  return dept;
}

async function createDepartment({ department_name, department_code, description = '' }) {
  const code = department_code.trim().toUpperCase();
  const name = department_name.trim();

  const existing = await getOne(
    'SELECT id FROM departments WHERE department_code = ? OR LOWER(department_name) = LOWER(?)',
    [code, name]
  );
  if (existing) {
    throw new AppError('Department with this name or code already exists.', 409);
  }

  const result = await runQuery(
    'INSERT INTO departments (department_name, department_code, description) VALUES (?, ?, ?)',
    [name, code, description.trim()]
  );

  return getDepartmentById(result.lastID);
}

async function updateDepartment(id, { department_name, department_code, description }) {
  const existing = await getDepartmentById(id);

  const nextName = department_name !== undefined ? department_name.trim() : existing.department_name;
  const nextCode =
    department_code !== undefined ? department_code.trim().toUpperCase() : existing.department_code;
  const nextDesc = description !== undefined ? description.trim() : existing.description;

  await runQuery(
    `UPDATE departments
     SET department_name = ?, department_code = ?, description = ?
     WHERE id = ?`,
    [nextName, nextCode, nextDesc, id]
  );

  return getDepartmentById(id);
}

async function deleteDepartment(id) {
  await getDepartmentById(id);
  await runQuery('DELETE FROM departments WHERE id = ?', [id]);
  return { deletedId: Number(id) };
}

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment,
};
