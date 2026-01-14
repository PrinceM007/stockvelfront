import React, { useEffect, useState } from 'react';
import { contributionsService } from '../../services/contributions.service';
import MonthSelector from './MonthSelector';

const ContributionsPage = () => {
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [newContribution, setNewContribution] = useState({
    memberId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  useEffect(() => {
    fetchContributions();
  }, [selectedMonth, selectedYear]);

  const fetchContributions = async () => {
    try {
      setLoading(true);
      const response = await contributionsService.getContributions({
        // Add date filtering logic here
      });
      setContributions(response || []);
    } catch (error) {
      console.error('Error fetching contributions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContribution = async () => {
    try {
      await contributionsService.createContribution({
        ...newContribution,
        amount: parseFloat(newContribution.amount)
      });
      alert('Contribution added successfully!');
      setNewContribution({
        memberId: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        notes: ''
      });
      fetchContributions();
    } catch (error) {
      alert(error.detail || 'Failed to add contribution');
    }
  };

  const totalAmount = contributions.reduce((sum, c) => sum + c.amount, 0);

  return (
    <div className="contributions-page">
      <div className="page-header">
        <h2>Contributions Management</h2>
        <MonthSelector
          month={selectedMonth}
          year={selectedYear}
          onMonthChange={setSelectedMonth}
          onYearChange={setSelectedYear}
        />
      </div>

      <div className="summary-cards">
        <div className="summary-card">
          <h3>Total Contributions</h3>
          <p className="amount">R {totalAmount.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3>Total Members</h3>
          <p className="count">{contributions.length}</p>
        </div>
      </div>

      <div className="add-contribution">
        <h3>Add New Contribution</h3>
        <div className="form-row">
          <input
            type="text"
            placeholder="Member ID"
            value={newContribution.memberId}
            onChange={(e) => setNewContribution({...newContribution, memberId: e.target.value})}
          />
          <input
            type="number"
            placeholder="Amount"
            value={newContribution.amount}
            onChange={(e) => setNewContribution({...newContribution, amount: e.target.value})}
          />
          <input
            type="date"
            value={newContribution.date}
            onChange={(e) => setNewContribution({...newContribution, date: e.target.value})}
          />
          <input
            type="text"
            placeholder="Notes"
            value={newContribution.notes}
            onChange={(e) => setNewContribution({...newContribution, notes: e.target.value})}
          />
          <button onClick={handleAddContribution}>Add</button>
        </div>
      </div>

      <div className="contributions-list">
        <h3>Recent Contributions</h3>
        {loading ? (
          <div>Loading contributions...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Member ID</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {contributions.map(contribution => (
                <tr key={contribution.id}>
                  <td>{contribution.memberId}</td>
                  <td>{new Date(contribution.date).toLocaleDateString()}</td>
                  <td>R {contribution.amount.toFixed(2)}</td>
                  <td>{contribution.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ContributionsPage;