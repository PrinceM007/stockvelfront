import React, { useEffect, useState } from 'react';
import { statementsService } from '../../services/statements.service';

const StatementPage = () => {
  const [statements, setStatements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMember, setSelectedMember] = useState('');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  useEffect(() => {
    fetchStatements();
  }, [selectedMember]);

  const fetchStatements = async () => {
    try {
      setLoading(true);
      if (selectedMember) {
        const response = await statementsService.getStatementsByMember(selectedMember);
        setStatements(response || []);
      } else {
        setStatements([]);
      }
    } catch (error) {
      console.error('Error fetching statements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateStatement = async () => {
    if (!selectedMember) {
      alert('Please select a member');
      return;
    }

    try {
      await statementsService.generateStatement({
        memberId: selectedMember,
        year: selectedYear,
        month: selectedMonth
      });
      alert('Statement generated successfully!');
      fetchStatements();
    } catch (error) {
      alert(error.detail || 'Failed to generate statement');
    }
  };

  return (
    <div className="statements-page">
      <h2>Statements</h2>
      
      <div className="generate-section">
        <h3>Generate Statement</h3>
        <div className="form-row">
          <input
            type="text"
            placeholder="Member ID"
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
          />
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(parseInt(e.target.value))}>
            {Array.from({length: 12}, (_, i) => i + 1).map(month => (
              <option key={month} value={month}>
                {new Date(2000, month - 1, 1).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select value={selectedYear} onChange={(e) => setSelectedYear(parseInt(e.target.value))}>
            {Array.from({length: 5}, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <button onClick={handleGenerateStatement} disabled={!selectedMember}>
            Generate
          </button>
        </div>
      </div>

      <div className="statements-list">
        <h3>Generated Statements</h3>
        {loading ? (
          <div>Loading statements...</div>
        ) : statements.length === 0 ? (
          <p>No statements found</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Member ID</th>
                <th>Period</th>
                <th>Generated Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {statements.map(statement => (
                <tr key={statement.id}>
                  <td>{statement.memberId}</td>
                  <td>{statement.periodMonth}/{statement.periodYear}</td>
                  <td>{new Date(statement.generatedAtUtc).toLocaleDateString()}</td>
                  <td>
                    <button 
                      onClick={() => {
                        const content = JSON.parse(statement.contentJson);
                        // Display statement content in modal or new page
                        alert(JSON.stringify(content, null, 2));
                      }}
                      className="btn btn-sm"
                    >
                      View
                    </button>
                    <button 
                      onClick={() => {/* Implement download */}}
                      className="btn btn-sm"
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default StatementPage;