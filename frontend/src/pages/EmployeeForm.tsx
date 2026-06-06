import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeeService } from '../services/employeeService';
import { departmentService, Department } from '../services/departmentService';
import { ArrowLeft, Loader2, Save } from 'lucide-react';

const EmployeeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    emp_id: '',
    name: '',
    age: '',
    email: '',
    phone: '',
    department_id: '',
    position: '',
    basic_salary: '',
    status: 'ACTIVE',
    join_date: new Date().toISOString().split('T')[0],
  });

  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const depts = await departmentService.getAll();
        setDepartments(depts);

        if (isEdit) {
          const emp = await employeeService.getById(Number(id));
          setFormData({
            emp_id: emp.emp_id,
            name: emp.name,
            age: emp.age?.toString() || '',
            email: emp.email || '',
            phone: emp.phone || '',
            department_id: emp.department_id?.toString() || '',
            position: emp.position || '',
            basic_salary: emp.basic_salary?.toString() || '',
            status: emp.status,
            join_date: emp.join_date || '',
          });
        }
      } catch (err) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const payload = {
      ...formData,
      age: formData.age ? Number(formData.age) : undefined,
      basic_salary: formData.basic_salary ? Number(formData.basic_salary) : undefined,
      department_id: formData.department_id ? Number(formData.department_id) : undefined,
    };

    try {
      if (isEdit) {
        await employeeService.update(Number(id), payload);
      } else {
        await employeeService.create(payload as any);
      }
      navigate('/employees');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <button onClick={() => navigate('/employees')} className="flex items-center text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to List
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-800">{isEdit ? 'Edit Employee' : 'Add New Employee'}</h2>
          <p className="text-sm text-gray-500">Enter the employee's personal and professional details</p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="bg-red-50 text-red-700 p-4 rounded-md">{error}</div>}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID*</label>
              <input name="emp_id" required className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.emp_id} onChange={handleChange} placeholder="e.g. EMP001" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name*</label>
              <input name="name" required className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.name} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input name="email" type="email" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.email} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input name="phone" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.phone} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
              <select name="department_id" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.department_id} onChange={handleChange}>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
              <input name="position" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.position} onChange={handleChange} placeholder="e.g. Software Engineer" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Basic Salary</label>
              <input name="basic_salary" type="number" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.basic_salary} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Join Date</label>
              <input name="join_date" type="date" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.join_date} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select name="status" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.status} onChange={handleChange}>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="ON_LEAVE">On Leave</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input name="age" type="number" className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-indigo-500" value={formData.age} onChange={handleChange} />
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-gray-50">
            <button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 font-bold flex items-center disabled:opacity-50"
            >
              {submitting ? <Loader2 className="animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
              {isEdit ? 'Update Employee' : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
