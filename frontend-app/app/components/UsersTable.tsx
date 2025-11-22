"use client";

import React, { useState } from 'react';

interface User {
  broker: string;
  brokerId: string;
  activePositions: number;
  availableCapital: string;
  totalDeployedStrategies: number;
  activeStrategies: number;
  status: 'Active' | 'Pending';
  currentPsl: string;
  requiredCapital: string;
}

const UsersTable = () => {
  // Mock data based on the Figma design
  const users: User[] = [
    {
      broker: 'Zerodha',
      brokerId: 'DU000004',
      activePositions: 1,
      availableCapital: '₹ 1.54 Cr',
      totalDeployedStrategies: 3,
      activeStrategies: 1,
      status: 'Active',
      currentPsl: '₹ 50.02 K',
      requiredCapital: '₹ 50.02 K'
    },
    {
      broker: 'Angel One',
      brokerId: 'NMIBN1026',
      activePositions: 2,
      availableCapital: '₹ 2.50 K',
      totalDeployedStrategies: 2,
      activeStrategies: 2,
      status: 'Active',
      currentPsl: '₹ 60.02 K',
      requiredCapital: '₹ 60.02 K'
    },
    {
      broker: 'Finvasia',
      brokerId: 'FA13909',
      activePositions: 0,
      availableCapital: '₹ 50.02 K',
      totalDeployedStrategies: 0,
      activeStrategies: 0,
      status: 'Pending',
      currentPsl: '₹ 0.00',
      requiredCapital: '₹ 0.00'
    }
  ];

  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Pending'>('all');

  const filteredUsers = statusFilter === 'all' 
    ? users 
    : users.filter(user => user.status === statusFilter);

  return (
    <div className="bg-gray-900 p-6 rounded-lg shadow-md border border-gray-700 mt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-white">Users</h2>
        <div className="flex space-x-2">
          <button 
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1 text-xs rounded-md transition-all ${statusFilter === 'all' 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
          >
            All Users
          </button>
          <button 
            onClick={() => setStatusFilter('Active')}
            className={`px-3 py-1 text-xs rounded-md transition-all ${statusFilter === 'Active' 
              ? 'bg-green-600 text-white' 
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
          >
            Active
          </button>
          <button 
            onClick={() => setStatusFilter('Pending')}
            className={`px-3 py-1 text-xs rounded-md transition-all ${statusFilter === 'Pending' 
              ? 'bg-yellow-600 text-white' 
              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
          >
            Pending
          </button>
        </div>
      </div>
      <div className="overflow-x-auto bg-gray-800 rounded-lg">
        <table className="min-w-full divide-y divide-gray-700">
          <thead>
            <tr className="bg-gray-800">
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Broker</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Active Positions</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Available Capital</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Total Strategies</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Active Strategies</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Current P&L</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Required Capital</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {filteredUsers.length > 0 ? filteredUsers.map((user, index) => (
              <tr key={index} className={index % 2 === 0 ? 'bg-gray-800' : 'bg-gray-750'}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="h-8 w-8 rounded-full bg-gray-700 flex items-center justify-center mr-3">
                      <span className="text-xs font-medium text-white">{user.broker.substring(0, 2)}</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{user.broker}</div>
                      <div className="text-xs text-gray-400">{user.brokerId}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.activePositions}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.availableCapital}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.totalDeployedStrategies}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.activeStrategies}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${user.status === 'Active' ? 'bg-green-900 text-green-300' : 'bg-yellow-900 text-yellow-300'}`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.currentPsl}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.requiredCapital}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-400">
                  No users found with the selected filter
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4 text-sm text-gray-400">
        Showing {filteredUsers.length} of {users.length} users
      </div>
    </div>
  );
};

export default UsersTable;
