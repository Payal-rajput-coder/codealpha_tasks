import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

const PublicLayout = () => (
  <div>
    <Navbar />
    <Outlet />
  </div>
);

export default PublicLayout;
