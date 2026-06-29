import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const UserLayout = () => (
  <div>
    <Navbar />
    <main className="page-content">
      <Outlet />
    </main>
  </div>
);

export default UserLayout;
