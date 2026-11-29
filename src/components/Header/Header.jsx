import React, { useEffect, useRef, useState } from 'react';
import { scroller } from 'react-scroll';
import { FaFacebookF, FaXTwitter, FaInstagram, FaTiktok } from 'react-icons/fa6';
import Logo from '../../assets/logo.png';
import './Header.css';

const menuBreakpoint = 'screen and (max-width: 1200px)';
const menuItems = [
  { id: 'home', label: 'Home' },
  { id: 'programs', label: 'Programs' },
  { id: 'reasons', label: 'Why us' },
  { id: 'plans', label: 'Plans' },
  { id: 'testimonials', label: 'Testimonials' },
];

const Header = () => {
  const [menuOpened, setMenuOpened] = useState(false);
  const [isCompact, setIsCompact] = useState(() => window.matchMedia(menuBreakpoint).matches);
  const [isHamburgerVisible, setIsHamburgerVisible] = useState(false);
  const [activeSection, setActiveSection] = useState(menuItems[0].id);
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    const viewport = window.matchMedia(menuBreakpoint);
    const toggleButton = toggleRef.current;
    const sections = menuItems.map(({ id }) => document.getElementById(id)).filter(Boolean);
    let frame;

    const updateActiveSection = () => {
      frame = undefined;
      const headerHeight = viewport.matches ? headerRef.current.offsetHeight : 0;
      let currentSection = menuItems[0].id;

      // Allow for rounding when smooth scrolling reaches the section.
      for (const section of sections) {
        if (section.getBoundingClientRect().top > headerHeight + 1) break;
        currentSection = section.id;
      }

      // A tall viewport can reach the bottom before the last section reaches the header.
      const lastSection = sections[sections.length - 1];
      const atPageEnd = window.scrollY > 0 &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      if (atPageEnd && lastSection?.getBoundingClientRect().top < window.innerHeight) {
        currentSection = lastSection.id;
      }

      setActiveSection(currentSection);
    };

    const scheduleSectionUpdate = () => {
      if (frame === undefined) frame = window.requestAnimationFrame(updateActiveSection);
    };

    const handleBreakpointChange = ({ matches }) => {
      setIsCompact(matches);
      if (!matches) setMenuOpened(false);
      scheduleSectionUpdate();
    };

    viewport.addEventListener('change', handleBreakpointChange);
    window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
    window.addEventListener('resize', scheduleSectionUpdate);

    const resizeObserver = new ResizeObserver((entries) => {
      const toggleBox = entries.find(({ target }) => target === toggleButton)?.contentRect;
      if (toggleBox) {
        setIsHamburgerVisible(toggleBox.width > 0 && toggleBox.height > 0);
      }
      scheduleSectionUpdate();
    });
    resizeObserver.observe(toggleButton);
    resizeObserver.observe(headerRef.current);
    sections.forEach((section) => resizeObserver.observe(section));
    updateActiveSection();

    return () => {
      viewport.removeEventListener('change', handleBreakpointChange);
      window.removeEventListener('scroll', scheduleSectionUpdate);
      window.removeEventListener('resize', scheduleSectionUpdate);
      resizeObserver.disconnect();
      if (frame !== undefined) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!menuOpened || !isCompact) return;

    const container = document.querySelector('.Container');
    container?.classList.add('effect-open-menu');

    const handleOutsideClick = (event) => {
      if (menuRef.current.contains(event.target)) return;

      if (menuRef.current.contains(document.activeElement)) {
        toggleRef.current.focus({ preventScroll: true });
      }
      setMenuOpened(false);
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        toggleRef.current.focus({ preventScroll: true });
        setMenuOpened(false);
      }
    };

    document.addEventListener('click', handleOutsideClick, true);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('click', handleOutsideClick, true);
      document.removeEventListener('keydown', handleEscape);
      container?.classList.remove('effect-open-menu');
    };
  }, [isCompact, menuOpened]);

  const handleNavigation = (event, id) => {
    if (menuOpened) {
      toggleRef.current.focus({ preventScroll: true });
      setMenuOpened(false);
    }

    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    const offset = isCompact && id !== menuItems[0].id ? -headerRef.current.offsetHeight : 0;
    scroller.scrollTo(id, { offset, smooth: true });
  };

  return (
    <header className="header" ref={headerRef}>
      <img src={Logo} alt="logo written The Fit Club" className="logo"/>
      <nav className="menu" ref={menuRef}>
        <button
          type="button"
          className="menu-toggle"
          aria-label={menuOpened ? 'Close menu' : 'Open menu'}
          aria-controls="header-menu"
          aria-expanded={menuOpened}
          onClick={() => setMenuOpened((opened) => !opened)}
          ref={toggleRef}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div
          className="menu-content"
          id="header-menu"
          inert={isCompact && !menuOpened ? '' : undefined}
        >
          <ul className="menu-list">
            {menuItems.map(({ id, label }) => {
              const isActive = id === activeSection;

              return (
                <li key={id} className={isHamburgerVisible && isActive ? 'is-active' : undefined}>
                  <a
                    href={`#${id}`}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleNavigation(event, id)}
                  >
                    {label}
                  </a>
                </li>
              );
            })}
          </ul>

          <ul className="social-media">
            <li>
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">
                <FaFacebookF aria-label="facebook button"/>
              </a>
            </li>
            <li>
              <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer">
                <FaXTwitter aria-label="twitter button"/>
              </a>
            </li>
            <li>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">
                <FaInstagram aria-label="instagram button"/>
              </a>
            </li>
            <li>
              <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer">
                <FaTiktok aria-label="tiktok button"/>
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Header;
