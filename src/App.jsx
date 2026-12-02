import React, { useState, useEffect } from 'react';
import { X, Mail, Phone, Clock } from 'lucide-react';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import TodoList from './components/TodoList';
import ProfileProgressSidebar from './components/ProfileProgressSidebar';
import CircleBottomNav from './components/CircleBottomNav';
import CreateClassModal from './components/CreateClassModal';
import EnterClassModal from './components/EnterClassModal';
import CommandSearchModal from './components/CommandSearchModal';
import StudentProfileForm from './components/StudentProfileForm';
import GuidanceExamBank from './components/GuidanceExamBank';
import ApplicantExamRunner from './components/ApplicantExamRunner';
import ApplicantReferralSlip from './components/ApplicantReferralSlip';
import GuidanceAptitudeResults from './components/GuidanceAptitudeResults';
import GuidanceLegacyMigration from './components/GuidanceLegacyMigration';
import FacultyClassRoster from './components/FacultyClassRoster';
import RegistrarSubjectSetup from './components/RegistrarSubjectSetup';
import RegistrarCurriculumSetup from './components/RegistrarCurriculumSetup';
import RegistrarEnrollmentRun from './components/RegistrarEnrollmentRun';
import RegistrarSectionSetup from './components/RegistrarSectionSetup';
import AccountingTuitionSetup from './components/AccountingTuitionSetup';
import StudentClearanceGate from './components/StudentClearanceGate';
import InterimEvaluationHub from './components/InterimEvaluationHub';
import CashierSeriesManager from './components/CashierSeriesManager';
import CashierRegisterPOS from './components/CashierRegisterPOS';
import RegistrarEnrollmentConfirm from './components/RegistrarEnrollmentConfirm';
import SystemSettings from './components/SystemSettings';
import { 
  SYSTEM_ROLES,
  ROLE_TAB_MAP
} from './data/examMockData';

export default function App() {
  // Navigation & Role state
  const [currentRole, setCurrentRole] = useState('registrar');
  const [activeTab, setActiveTab] = useState('gate-7');
  const [profileStep, setProfileStep] = useState(1);
  const [filter, setFilter] = useState('all');
  const [classes, setClasses] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEnterModalOpen, setIsEnterModalOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Lesson data matching the design
  const [currentLesson, setCurrentLesson] = useState({
    id: 'lucy-1400',
    title: '111426 1400 Lucy',
    time: 'Today 14:00 Start (40min)',
    teacher: '006a.user.cl...',
    type: 'Public Lesson',
    present: '0/2',
    startedAgo: '< 1min',
  });

  const handleRoleChange = (newRoleId, targetTab = null) => {
    setCurrentRole(newRoleId);
    const roleObj = SYSTEM_ROLES.find((r) => r.id === newRoleId);
    const allowed = ROLE_TAB_MAP[newRoleId] || [];
    if (targetTab && (allowed.includes(targetTab) || targetTab === 'settings')) {
      setActiveTab(targetTab);
    } else if (activeTab === 'settings') {
      return;
    } else if (!allowed.includes(activeTab)) {
      setActiveTab(roleObj ? roleObj.defaultTab : (allowed[0] || 'gate-7'));
    }
  };

  const handleAddClass = (newClass) => {
    setClasses((prev) => [newClass, ...prev]);
  };

  const handleEnterLesson = (lesson) => {
    setCurrentLesson(lesson);
    setIsEnterModalOpen(true);
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'settings':
        return 'System Settings & Role Explorer';
      case 'gate-7':
        return 'Subject Master List';
      case 'gate-8':
        return 'Curriculum Builder';
      case 'gate-9':
        return 'Enrollment Run Setup';
      case 'gate-10':
        return 'Section Management & Preferential Slots';
      case 'gate-11':
        return 'Tuition & Fee Assessment';
      case 'gate-12':
        return 'Parallel Academic Clearance';
      case 'gate-13':
        return 'Interim Evaluation & Assessment';
      case 'gate-14a':
        return 'Receipt Series Manager';
      case 'gate-14b':
        return 'Cashier Register POS';
      case 'gate-14':
        return 'Cashier Register POS';
      case 'gate-15':
        return 'Enrollment Confirmation & COE';
      case 'exam-bank':
        return 'Exam Bank & Setup';
      case 'applicant-exam':
        return 'Entrance Examination';
      case 'referral-slip':
        return 'Guidance Referral Slip';
      case 'aptitude-results':
        return 'RPM Aptitude Encoding';
      case 'legacy-migration':
        return 'Legacy Exam Migration';
      case 'faculty-roster':
        return 'Class Roster Sheet';
      case 'profile':
        return 'Cadet Profile';
      case 'home':
        return 'Dashboard';
      default:
        return 'SCMBT Portal';
    }
  };

  const getUserBadge = () => {
    const activeRoleObj = SYSTEM_ROLES.find((r) => r.id === currentRole);
    if (activeRoleObj) {
      return activeRoleObj.user;
    }
    return { name: 'Juan Dela Cruz', tier: 'Cadet', avatar: '01' };
  };

  return (
    <div className="app-grey-page-wrapper">
      {/* 1 Main Container on Grey Page */}
      <div className="prod-app-shell">
        {/* Column 1: Leftmost Full-Height Navigation Sidebar (Collapsible into Floating Capsule) */}
        <Sidebar
          activeTab={activeTab}
          onTabSelect={setActiveTab}
          todoCount={1}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          currentRole={currentRole}
        />

        {/* Main Workspace Stage (TopBar + Content Stage) */}
        <div className="prod-stage-wrapper">
          {/* Top Header Bar with Cmd+K search, role switcher, and utility icons */}
          <TopBar
            title={getPageTitle()}
            lessonCount={1}
            user={getUserBadge()}
            currentRole={currentRole}
            rolesList={SYSTEM_ROLES}
            onRoleChange={handleRoleChange}
            onSearchClick={() => setIsSearchOpen(true)}
            onSettingsClick={() => setActiveTab('settings')}
            isSettingsActive={activeTab === 'settings'}
            onSupportClick={() => setIsSupportOpen(true)}
            isSupportActive={isSupportOpen}
            onCreateClassClick={() => setIsCreateModalOpen(true)}
            unreadCount={1}
          />

          {/* VIEW SWITCHER */}
          {activeTab === 'gate-7' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarSubjectSetup onNavigateToCurriculum={() => setActiveTab('gate-8')} />
            </div>
          ) : activeTab === 'gate-8' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarCurriculumSetup onNavigateToSubjects={() => setActiveTab('gate-7')} />
            </div>
          ) : activeTab === 'gate-9' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarEnrollmentRun onNavigateToSections={() => setActiveTab('gate-10')} />
            </div>
          ) : activeTab === 'gate-10' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarSectionSetup onNavigateToRuns={() => setActiveTab('gate-9')} />
            </div>
          ) : activeTab === 'gate-11' ? (
            <div className="prod-fullwidth-workspace">
              <AccountingTuitionSetup currentRole={currentRole} />
            </div>
          ) : activeTab === 'gate-12' ? (
            <div className="prod-fullwidth-workspace">
              <StudentClearanceGate onNavigateToEvaluation={() => setActiveTab('gate-13')} />
            </div>
          ) : activeTab === 'gate-13' ? (
            <div className="prod-fullwidth-workspace">
              <InterimEvaluationHub onNavigateToCashier={() => setActiveTab('gate-14b')} />
            </div>
          ) : activeTab === 'gate-14a' ? (
            <div className="prod-fullwidth-workspace">
              <CashierSeriesManager onNavigateToPOS={() => setActiveTab('gate-14b')} />
            </div>
          ) : activeTab === 'gate-14b' || activeTab === 'gate-14' ? (
            <div className="prod-fullwidth-workspace">
              <CashierRegisterPOS onNavigateToCOE={() => setActiveTab('gate-15')} />
            </div>
          ) : activeTab === 'gate-15' ? (
            <div className="prod-fullwidth-workspace">
              <RegistrarEnrollmentConfirm />
            </div>
          ) : activeTab === 'exam-bank' ? (
            <div className="prod-fullwidth-workspace">
              <GuidanceExamBank />
            </div>
          ) : activeTab === 'applicant-exam' ? (
            <div className="prod-fullwidth-workspace">
              <ApplicantExamRunner
                onNavigateToReferral={() => setActiveTab('referral-slip')}
                onNavigateToCourseSelection={() => {
                  alert('Admission requirement satisfied! Application status updated to "course_selection".');
                  setActiveTab('profile');
                }}
                onBackToExamBank={() => setActiveTab('exam-bank')}
              />
            </div>
          ) : activeTab === 'referral-slip' ? (
            <div className="prod-fullwidth-workspace">
              <ApplicantReferralSlip
                onBackToExam={() => setActiveTab('applicant-exam')}
              />
            </div>
          ) : activeTab === 'aptitude-results' ? (
            <div className="prod-fullwidth-workspace">
              <GuidanceAptitudeResults />
            </div>
          ) : activeTab === 'legacy-migration' ? (
            <div className="prod-fullwidth-workspace">
              <GuidanceLegacyMigration />
            </div>
          ) : activeTab === 'faculty-roster' ? (
            <div className="prod-fullwidth-workspace">
              <FacultyClassRoster />
            </div>
          ) : activeTab === 'profile' ? (
            <div className="prod-touching-workspace">
              <div className="prod-center-column">
                <StudentProfileForm 
                  currentStep={profileStep}
                  onStepChange={setProfileStep}
                  onSaveSuccess={() => setActiveTab('home')}
                />
              </div>
              <ProfileProgressSidebar
                currentStep={profileStep}
                onSelectStep={setProfileStep}
                completedSteps={[1, 2, 3, 4]}
                totalSteps={5}
                lastSaved="Just now"
              />
            </div>
          ) : activeTab === 'settings' ? (
            <div className="prod-fullwidth-workspace">
              <SystemSettings 
                currentRole={currentRole}
                onRoleChange={handleRoleChange}
                onNavigateToTab={(tabId) => setActiveTab(tabId)}
              />
            </div>
          ) : (
            <div className="prod-touching-workspace">
              <div className="prod-center-column">
                <MainContent
                  classes={classes}
                  onCreateClassClick={() => setIsCreateModalOpen(true)}
                  filter={filter}
                  setFilter={setFilter}
                />
              </div>
              <TodoList
                lesson={currentLesson}
                onEnterLesson={handleEnterLesson}
              />
            </div>
          )}
        </div>

        {/* Mobile Native Bottom Navigation Bar (< 768px) */}
        <CircleBottomNav
          activeTab={activeTab}
          onTabSelect={(tabId) => {
            if (tabId === 'support') {
              setIsSupportOpen(true);
            } else {
              setActiveTab(tabId);
            }
          }}
          todoBadge={1}
        />

        {/* Dialog Modals */}
        <CommandSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          currentRole={currentRole}
          onNavigateTab={(tabId) => setActiveTab(tabId)}
          onRoleChange={handleRoleChange}
          onOpenSupport={() => setIsSupportOpen(true)}
        />

        {isSupportOpen && (
          <div
            className="modal-backdrop"
            onClick={() => setIsSupportOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Support and Help Desk"
          >
            <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Support &amp; Help Desk</h2>
                <button
                  type="button"
                  className="icon-action-btn"
                  onClick={() => setIsSupportOpen(false)}
                  aria-label="Close support dialog"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="modal-body">
                <p className="support-modal-desc">
                  Contact the SCMBT Institutional Portal support team for account access, enrollment assistance, or technical issues.
                </p>
                <div className="support-contact-list">
                  <div className="support-contact-item">
                    <Mail size={16} strokeWidth={2} />
                    <div>
                      <div className="support-contact-title">IT &amp; Portal Help Desk</div>
                      <div className="support-contact-value">support@scmbt.edu.ph</div>
                    </div>
                  </div>
                  <div className="support-contact-item">
                    <Phone size={16} strokeWidth={2} />
                    <div>
                      <div className="support-contact-title">Registrar &amp; Admissions Hotline</div>
                      <div className="support-contact-value">(02) 8524-7100 loc. 204</div>
                    </div>
                  </div>
                  <div className="support-contact-item">
                    <Clock size={16} strokeWidth={2} />
                    <div>
                      <div className="support-contact-title">Office Hours</div>
                      <div className="support-contact-value">Mon–Fri, 08:00 AM – 05:00 PM PHT</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsSupportOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <CreateClassModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onCreateClass={handleAddClass}
        />

        <EnterClassModal
          isOpen={isEnterModalOpen}
          onClose={() => setIsEnterModalOpen(false)}
          lesson={currentLesson}
        />
      </div>
    </div>
  );
}
