// src/components/NavLink.jsx
import React from 'react';
import { NavLink as RouterNavLink } from 'react-router-dom';

const NavLink = ({ to, children }) => {
  return (
    <RouterNavLink
      to={to}
      className={({ isActive }) => 
        isActive ? 'nav-link active-tab' : 'nav-link'
      }
    >
      {children}
    </RouterNavLink>
  );
};

export default NavLink;