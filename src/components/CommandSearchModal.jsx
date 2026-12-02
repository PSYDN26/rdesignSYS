import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  LayoutGrid,
  BookOpen,
  ClipboardCheck,
  FileText,
  Brain,
  FileSpreadsheet,
  GraduationCap,
  Users,
  Layers,
  Calculator,
  ShieldCheck,
  Receipt,
  FileCheck2,
  Settings,
  HelpCircle,
  UserCheck,
  CornerDownLeft,
  X
} from 'lucide-react';
import { SYSTEM_ROLES, ROLE_TAB_MAP } from '../data/examMockData';

const SEARCHABLE_PAGES = [
  { id: 'home', label: 'Dashboard', section: 'General', keywords: 'home overview schedule classes', icon: LayoutGrid },
  { id: 'gate-7', label: 'Subject Master List', section: 'Registrar', keywords: 'subjects courses units catalog gate 7', icon: BookOpen },
  { id: 'gate-8', label: 'Curriculum Builder', section: 'Registrar', keywords: 'curriculum program prospectus gate 8', icon: Layers },
  { id: 'gate-9', label: 'Enrollment Run Setup', section: 'Registrar', keywords: 'enrollment run term semester gate 9', icon: FileSpreadsheet },
  { id: 'gate-10', label: 'Section Management', section: 'Registrar', keywords: 'sections preferential slots schedule gate 10', icon: Users },
  { id: 'gate-11', label: 'Tuition & Fee Assessment', section: 'Accounting', keywords: 'tuition fees installment billing gate 11', icon: Calculator },
  { id: 'gate-12', label: 'Parallel Academic Clearance', section: 'Clearance', keywords: 'clearance holds academic gate 12', icon: ShieldCheck },
  { id: 'gate-13', label: 'Interim Evaluation', section: 'Evaluation', keywords: 'evaluation assessment load gate 13', icon: ClipboardCheck },
  { id: 'gate-14a', label: 'Receipt Series Manager', section: 'Cashier', keywords: 'receipt series or numbers gate 14a', icon: FileSpreadsheet },
  { id: 'gate-14b', label: 'Cashier Register POS', section: 'Cashier', keywords: 'cashier pos payment billing gate 14b', icon: Receipt },
  { id: 'gate-15', label: 'Enrollment Confirmation & COE', section: 'Registrar', keywords: 'coe certificate enrollment confirm gate 15', icon: FileCheck2 },
  { id: 'exam-bank', label: 'Exam Bank & Setup', section: 'Guidance', keywords: 'exam questions entrance test bank', icon: BookOpen },
  { id: 'applicant-exam', label: 'Entrance Examination', section: 'Guidance', keywords: 'applicant exam runner test', icon: ClipboardCheck },
  { id: 'referral-slip', label: 'Guidance Referral Slip', section: 'Guidance', keywords: 'referral slip guidance counseling', icon: FileText },
  { id: 'aptitude-results', label: 'RPM Aptitude Encoding', section: 'Guidance', keywords: 'aptitude rpm results psychometric', icon: Brain },
  { id: 'legacy-migration', label: 'Legacy Exam Migration', section: 'Executive', keywords: 'migration legacy import records', icon: FileSpreadsheet },
  { id: 'faculty-roster', label: 'Class Roster Sheet', section: 'Faculty', keywords: 'faculty class roster grades students', icon: GraduationCap },
  { id: 'profile', label: 'Cadet Profile', section: 'Cadet', keywords: 'student biodata personal information documents', icon: Users },
  { id: 'settings', label: 'System Settings & Role Explorer', section: 'System', keywords: 'settings preferences roles system', icon: Settings },
];

function CommandSearchDialog({
  onClose,
  currentRole,
  onNavigateTab,
  onRoleChange,
  onOpenSupport,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const allowedTabs = ROLE_TAB_MAP[currentRole] || [];

    const pageItems = SEARCHABLE_PAGES
      .filter((page) => {
        if (!q) return allowedTabs.includes(page.id) || page.id === 'settings';
        return (
          page.label.toLowerCase().includes(q) ||
          page.section.toLowerCase().includes(q) ||
          page.keywords.includes(q) ||
          page.id.toLowerCase().includes(q)
        );
      })
      .map((page) => ({
        key: `page-${page.id}`,
        type: 'page',
        id: page.id,
        label: page.label,
        meta: page.section,
        icon: page.icon,
      }));

    const supportItem =
      !q || 'support help desk contact assistance'.includes(q) || q.includes('support') || q.includes('help')
        ? [{
            key: 'action-support',
            type: 'support',
            label: 'Support & Help Desk',
            meta: 'System',
            icon: HelpCircle,
          }]
        : [];

    const roleItems = q
      ? SYSTEM_ROLES.filter(
          (role) =>
            role.label.toLowerCase().includes(q) ||
            role.user.name.toLowerCase().includes(q) ||
            'switch role'.includes(q)
        ).map((role) => ({
          key: `role-${role.id}`,
          type: 'role',
          id: role.id,
          label: `Switch to ${role.label}`,
          meta: role.user.name,
          icon: UserCheck,
        }))
      : [];

    return [...pageItems, ...supportItem, ...roleItems];
  }, [query, currentRole]);

  const safeActiveIndex = results.length ? Math.min(activeIndex, results.length - 1) : 0;

  const handleSelect = (item) => {
    if (!item) return;
    if (item.type === 'page') {
      onNavigateTab(item.id);
    } else if (item.type === 'role') {
      onRoleChange(item.id);
    } else if (item.type === 'support') {
      onOpenSupport();
    }
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
      return;
    }
    if (e.key === 'Enter' && results[safeActiveIndex]) {
      e.preventDefault();
      handleSelect(results[safeActiveIndex]);
    }
  };

  return (
    <div
      className="cmdk-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search"
    >
      <div
        className="cmdk-dialog"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="cmdk-input-row">
          <Search size={17} strokeWidth={2} className="cmdk-input-icon" />
          <input
            ref={inputRef}
            type="text"
            className="cmdk-input"
            placeholder="Search pages, modules, or switch roles..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            aria-label="Search portal"
          />
          {query && (
            <button
              type="button"
              className="cmdk-clear-btn"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          )}
          <kbd className="cmdk-esc-kbd">ESC</kbd>
        </div>

        <div className="cmdk-results" role="listbox">
          {results.length === 0 ? (
            <div className="cmdk-empty">No matching pages or actions for &ldquo;{query}&rdquo;</div>
          ) : (
            results.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === safeActiveIndex;
              return (
                <button
                  key={item.key}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`cmdk-item ${isSelected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => handleSelect(item)}
                >
                  <span className="cmdk-item-left">
                    <Icon size={16} strokeWidth={2} className="cmdk-item-icon" />
                    <span className="cmdk-item-label">{item.label}</span>
                  </span>
                  <span className="cmdk-item-right">
                    <span className="cmdk-item-meta">{item.meta}</span>
                    {isSelected && <CornerDownLeft size={13} strokeWidth={2} className="cmdk-enter-icon" />}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="cmdk-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}

export default function CommandSearchModal({ isOpen, ...props }) {
  if (!isOpen) return null;
  return <CommandSearchDialog {...props} />;
}
