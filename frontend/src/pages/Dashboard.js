import React, { useState, useEffect } from 'react';
import { Container } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import DashboardWelcome from '../components/dashboard/DashboardWelcome';
import DashboardStats from '../components/dashboard/DashboardStats';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalEmployees: 0,
    maleCount: 0,
    femaleCount: 0
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/employees');
      const employees = response.data;
      
      const total = employees.length;
      const maleCount = employees.filter(emp => emp.gender === 'MALE').length;
      const femaleCount = employees.filter(emp => emp.gender === 'FEMALE').length;
      
      setStats({ totalEmployees: total, maleCount, femaleCount });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  return (
    <Container>
      <DashboardHeader />
      
      {!user && (
        <DashboardWelcome />
      )}
      
      {user && (
        <>
          <DashboardStats stats={stats} />
          
          
        </>
      )}
    </Container>
  );
};

export default Dashboard;
