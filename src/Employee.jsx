import { useState } from 'react';

function Employee() {
    const [employeeName, setEmployeeName] = useState('');
    const [empId, setEmpId] = useState('');
    const [employees, setEmployees] = useState([]);

    function handleSubmit(event) {
        event.preventDefault();
        const name = employeeName.trim();
        const id = empId.trim();

        if (!name || !id) return;

        setEmployees((currentEmployees) => [
            ...currentEmployees,
            { name, id },
        ]);
        setEmployeeName('');
        setEmpId('');
    }

    return (
        <>
            <div className="page-heading">
                <div>
                    <h1>Employee directory</h1>
                </div>
                <div className="record-count"><span className="count-dot" /> {employees.length} {employees.length === 1 ? 'employee' : 'employees'}</div>
            </div>

            <section className="form-section" aria-labelledby="add-employee-heading">
                <div className="section-heading">
                    <div>
                        <h2 id="add-employee-heading">Add an employee</h2>
                    </div>
                </div>
                <form className="employee-form" onSubmit={handleSubmit}>
                    <div className="field">
                        <label htmlFor="employee-name">Employee name</label>
                        <input id="employee-name" type="text" placeholder="e.g. Alex Morgan" value={employeeName} onChange={(event) => setEmployeeName(event.target.value)} required />
                    </div>
                    <div className="field">
                        <label htmlFor="employee-id">Employee ID</label>
                        <input id="employee-id" type="text" placeholder="e.g. EMP-001" value={empId} onChange={(event) => setEmpId(event.target.value)} required />
                    </div>
                    <button className="add-button" type="submit"><span aria-hidden="true">+</span> Add employee</button>
                </form>
            </section>

            <section className="directory-section" aria-labelledby="directory-heading">
                <div className="directory-heading">
                    <div>
                        <h2 id="directory-heading">Employees <span className="heading-count">{employees.length}</span></h2>
                    </div>
                </div>
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr><th scope="col">EMPLOYEE NAME</th><th scope="col">EMPLOYEE ID</th></tr>
                        </thead>
                        <tbody>
                            {employees.length === 0 ? (
                                <tr><td className="empty-state" colSpan="2"><strong>No employees yet</strong></td></tr>
                            ) : employees.map((employee, index) => (
                                <tr key={index}>
                                    <td><span className="employee-cell"><span className="avatar" aria-hidden="true">{employee.name.charAt(0).toUpperCase()}</span><strong>{employee.name}</strong></span></td>
                                    <td className="employee-id">{employee.id}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}

export default Employee;