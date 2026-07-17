import React from 'react';
import { Link } from 'react-router-dom';

const NavBar = () => {
  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-40 print-hidden">
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span
            aria-hidden
            className="grid place-items-center w-9 h-9 rounded-lg bg-foreground text-background font-display font-bold text-lg leading-none transition-transform group-hover:-rotate-6"
          >
            P
          </span>
          <span className="text-xl font-display font-semibold tracking-tight text-foreground">
            Poster<span className="text-primary">Studio</span>
          </span>
        </Link>

        <span className="hidden sm:inline text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Editor de cartazes
        </span>
      </div>
    </header>
  );
};

export default NavBar;
