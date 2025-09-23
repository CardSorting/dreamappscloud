'use client';

import { useAdminAccess } from '@/lib/useAdminAccess';
import { useSession } from '@/lib/useSession';
import {
  Bot,
  ChevronDown,
  Image,
  LogOut,
  Menu,
  Palette,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import SearchBar from './SearchBar';

// SVG Bee Icon Component
const BeeIcon = ({ className = 'w-4 h-4' }: { className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    className={className}
    xmlns='http://www.w3.org/2000/svg'
  >
    {/* Bee body */}
    <ellipse
      cx='12'
      cy='14'
      rx='6'
      ry='8'
      fill='#F59E0B'
      stroke='#D97706'
      strokeWidth='1'
    />

    {/* Bee stripes */}
    <rect x='9' y='10' width='6' height='2' fill='#92400E' rx='1' />
    <rect x='9' y='13' width='6' height='2' fill='#92400E' rx='1' />
    <rect x='9' y='16' width='6' height='2' fill='#92400E' rx='1' />

    {/* Bee head */}
    <circle
      cx='12'
      cy='8'
      r='4'
      fill='#F59E0B'
      stroke='#D97706'
      strokeWidth='1'
    />

    {/* Bee eyes */}
    <circle cx='10.5' cy='7' r='1' fill='#1F2937' />
    <circle cx='13.5' cy='7' r='1' fill='#1F2937' />

    {/* Bee antennae */}
    <line
      x1='9'
      y1='5'
      x2='8'
      y2='3'
      stroke='#1F2937'
      strokeWidth='1.5'
      strokeLinecap='round'
    />
    <line
      x1='15'
      y1='5'
      x2='16'
      y2='3'
      stroke='#1F2937'
      strokeWidth='1.5'
      strokeLinecap='round'
    />
    <circle cx='8' cy='3' r='0.8' fill='#1F2937' />
    <circle cx='16' cy='3' r='0.8' fill='#1F2937' />

    {/* Bee wings */}
    <ellipse
      cx='8'
      cy='10'
      rx='2'
      ry='3'
      fill='#E5E7EB'
      fillOpacity='0.8'
      stroke='#9CA3AF'
      strokeWidth='0.5'
    />
    <ellipse
      cx='16'
      cy='10'
      rx='2'
      ry='3'
      fill='#E5E7EB'
      fillOpacity='0.8'
      stroke='#9CA3AF'
      strokeWidth='0.5'
    />
  </svg>
);

// Navigation items with enhanced structure
const navigationItems = [
  {
    name: 'Generate',
    href: '/',
    icon: Sparkles,
    description: 'Create AI art',
    emoji: '🎨',
  },
  {
    name: 'Gallery',
    href: '/gallery',
    icon: Image,
    description: 'Browse creations',
    emoji: '🖼️',
  },
  {
    name: 'AI Models',
    href: '/ai-models',
    icon: Bot,
    description: 'Explore models',
    emoji: '🤖',
  },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { session, signOut } = useSession();
  const { hasAdminAccess } = useAdminAccess();
  const pathname = usePathname();
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle outside clicks for user menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const isActiveRoute = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-gray-200/50 shadow-sm'
          : 'bg-white border-b border-gray-200'
      }`}
    >
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
        <div className='flex justify-between items-center h-16'>
          {/* Logo with enhanced branding */}
          <Link
            href='/'
            className='flex items-center space-x-3 group'
            aria-label='DreamBees Art - Go to homepage'
          >
            <div className='relative'>
              <div className='w-10 h-10 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105'>
                <Palette className='w-5 h-5 text-white' />
              </div>
              <div className='absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 blur'></div>
            </div>
            <div className='flex flex-col'>
              <span className='text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-200'>
                DreamBees Art
              </span>
              <span className='text-xs text-gray-500 -mt-1'>
                AI Art Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation with enhanced design */}
          <nav
            className='hidden lg:flex items-center space-x-1'
            role='navigation'
            aria-label='Main navigation'
          >
            {navigationItems.map(item => {
              const Icon = item.icon;
              const isActive = isActiveRoute(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`group relative px-4 py-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'text-purple-600 bg-purple-50'
                      : 'text-gray-700 hover:text-purple-600 hover:bg-gray-50'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <div className='flex items-center space-x-2'>
                    <Icon
                      className={`w-4 h-4 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}
                    />
                    <span className='font-medium text-sm'>{item.name}</span>
                  </div>

                  {/* Active indicator */}
                  {isActive && (
                    <div className='absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-purple-600 rounded-full'></div>
                  )}

                  {/* Tooltip */}
                  <div className='absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap'>
                    {item.description}
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Enhanced Search Bar */}
          <div className='hidden md:flex items-center flex-1 max-w-lg mx-6'>
            <div className='w-full relative'>
              <SearchBar placeholder='Search models, styles, or prompts...' />
            </div>
          </div>

          {/* Enhanced Right Side Actions */}
          <div className='hidden lg:flex items-center space-x-3'>
            {session ? (
              <>
                {/* Enhanced User Menu */}
                <div className='relative' ref={userMenuRef}>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className='flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200 group'
                    aria-label='User menu'
                    aria-expanded={isUserMenuOpen}
                  >
                    <div className='relative'>
                      {session.user?.image ? (
                        <img
                          src={session.user.image}
                          alt={session.user.name || 'User'}
                          className='w-8 h-8 rounded-full border-2 border-gray-200 group-hover:border-purple-300 transition-colors duration-200'
                        />
                      ) : (
                        <div className='w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                          <BeeIcon className='w-4 h-4 text-white' />
                        </div>
                      )}
                      <div className='absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 border-2 border-white rounded-full'></div>
                    </div>
                    <div className='flex flex-col items-start'>
                      <span className='text-sm font-medium text-gray-900'>
                        {session.user?.name || 'dreamer'}
                      </span>
                      <span className='text-xs text-gray-500'>Pro Member</span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {/* User Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className='absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200 py-2 z-50 animate-in fade-in-0 zoom-in-95 duration-200'>
                      <div className='px-4 py-3 border-b border-gray-100'>
                        <div className='flex items-center space-x-3'>
                          {session.user?.image ? (
                            <img
                              src={session.user.image}
                              alt={session.user.name || 'User'}
                              className='w-10 h-10 rounded-full'
                            />
                          ) : (
                            <div className='w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                              <BeeIcon className='w-5 h-5 text-white' />
                            </div>
                          )}
                          <div>
                            <p className='text-sm font-medium text-gray-900'>
                              {session.user?.name || 'dreamer'}
                            </p>
                            <p className='text-xs text-gray-500'>Local User</p>
                          </div>
                        </div>
                      </div>

                      <div className='py-2'>
                        <Link
                          href='/profile'
                          className='flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200'
                        >
                          <User className='w-4 h-4' />
                          <span>Profile</span>
                        </Link>

                        {hasAdminAccess && (
                          <Link
                            href='/admin'
                            className='flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200'
                          >
                            <Shield className='w-4 h-4' />
                            <span>Admin Panel</span>
                          </Link>
                        )}
                      </div>

                      <div className='border-t border-gray-100 py-2'>
                        <button
                          onClick={() => signOut()}
                          className='flex items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200 w-full'
                        >
                          <LogOut className='w-4 h-4' />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                href='/auth/signin'
                className='px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 font-medium text-sm shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Enhanced Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className='lg:hidden relative p-2 rounded-lg hover:bg-gray-50 transition-colors duration-200'
            aria-label='Toggle navigation menu'
            aria-expanded={isMenuOpen}
          >
            <div className='relative w-6 h-6'>
              <Menu
                className={`absolute inset-0 w-6 h-6 transition-all duration-300 ${isMenuOpen ? 'opacity-0 rotate-180' : 'opacity-100 rotate-0'}`}
              />
              <X
                className={`absolute inset-0 w-6 h-6 transition-all duration-300 ${isMenuOpen ? 'opacity-100 rotate-0' : 'opacity-0 -rotate-180'}`}
              />
            </div>
          </button>
        </div>

        {/* Enhanced Mobile Menu */}
        <div
          className={`lg:hidden transition-all duration-300 overflow-hidden ${
            isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className='border-t border-gray-200 py-6 space-y-6'>
            {/* Mobile Search */}
            <div className='px-2'>
              <SearchBar placeholder='Search models, styles, or prompts...' />
            </div>

            {/* Mobile Navigation */}
            <nav
              className='space-y-2'
              role='navigation'
              aria-label='Mobile navigation'
            >
              {navigationItems.map(item => {
                const Icon = item.icon;
                const isActive = isActiveRoute(item.href);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      isActive
                        ? 'bg-purple-50 text-purple-600 border-l-4 border-purple-600'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-purple-600'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className='w-5 h-5' />
                    <div className='flex flex-col'>
                      <span className='font-medium'>{item.name}</span>
                      <span className='text-xs text-gray-500'>
                        {item.description}
                      </span>
                    </div>
                    {isActive && (
                      <div className='ml-auto w-2 h-2 bg-purple-600 rounded-full'></div>
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Authentication */}
            {session && (
              <div className='pt-6 border-t border-gray-200'>
                <div className='flex items-center space-x-3 px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg'>
                  {session.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || 'User'}
                      className='w-10 h-10 rounded-full border-2 border-white shadow-sm'
                    />
                  ) : (
                    <div className='w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center'>
                      <BeeIcon className='w-5 h-5 text-white' />
                    </div>
                  )}
                  <div className='flex-1'>
                    <p className='text-sm font-medium text-gray-900'>
                      {session.user?.name || 'dreamer'}
                    </p>
                    <p className='text-xs text-gray-500'>Pro Member</p>
                  </div>
                  <div className='w-3 h-3 bg-green-400 rounded-full border-2 border-white'></div>
                </div>

                <div className='mt-3 space-y-1'>
                  <Link
                    href='/profile'
                    className='flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200'
                  >
                    <User className='w-4 h-4' />
                    <span className='text-sm'>Profile</span>
                  </Link>

                  {hasAdminAccess && (
                    <Link
                      href='/admin'
                      className='flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors duration-200'
                    >
                      <Shield className='w-4 h-4' />
                      <span className='text-sm'>Admin Panel</span>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
