import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { HiHome } from 'react-icons/hi';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="space-y-4">
        <span className="font-mono text-6xl sm:text-8xl font-black text-blue-500/30">
          404
        </span>
        <h1 className="text-2xl sm:text-4xl font-bold text-white">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          The requested route does not exist or has been relocated within the application.
        </p>
        <div className="pt-4">
          <Link to="/">
            <Button variant="primary" leftIcon={<HiHome className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
