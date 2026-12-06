import { html } from '../utils/html.js';

function Svg({ className = 'w-4 h-4', children, viewBox = '0 0 24 24' }) {
  return html`
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox=${viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className=${className}
      aria-hidden="true"
    >
      ${children}
    </svg>
  `;
}

export const ClockIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </${Svg}>
`;

export const FlameIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </${Svg}>
`;

export const FlaskIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2" />
    <path d="M8.5 2h7" />
    <path d="M7 16h10" />
  </${Svg}>
`;

export const CheckCircleIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </${Svg}>
`;

export const CheckIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <polyline points="20 6 9 17 4 12" />
  </${Svg}>
`;

export const SunIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" /><path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" /><path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
  </${Svg}>
`;

export const MoonIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </${Svg}>
`;

export const HelpCircleIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <path d="M12 17h.01" />
  </${Svg}>
`;

export const MicIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" x2="12" y1="19" y2="22" />
  </${Svg}>
`;

export const SparklesIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
  </${Svg}>
`;

export const ZapIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </${Svg}>
`;

export const LinkIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </${Svg}>
`;

export const CalendarIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
    <line x1="16" x2="16" y1="2" y2="6" />
    <line x1="8" x2="8" y1="2" y2="6" />
    <line x1="3" x2="21" y1="10" y2="10" />
  </${Svg}>
`;

export const RotateCcwIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </${Svg}>
`;

export const TrashIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M3 6h18" />
    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
  </${Svg}>
`;

export const XIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </${Svg}>
`;

export const SendIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="m22 2-7 20-4-9-9-4Z" />
    <path d="M22 2 11 13" />
  </${Svg}>
`;

export const ClipboardIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  </${Svg}>
`;

export const ShieldIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
  </${Svg}>
`;

export const LockIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </${Svg}>
`;

export const UsersIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </${Svg}>
`;

export const SettingsIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
    <circle cx="12" cy="12" r="3" />
  </${Svg}>
`;

export const LogOutIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" x2="9" y1="12" y2="12" />
  </${Svg}>
`;

export const CopyIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </${Svg}>
`;

export const PlusIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </${Svg}>
`;

export const EditIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
  </${Svg}>
`;

export const BookOpenIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </${Svg}>
`;

export const UserCheckIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <polyline points="16 11 18 13 22 9" />
  </${Svg}>
`;

export const UserXIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <line x1="17" x2="22" y1="8" y2="13" />
    <line x1="22" x2="17" y1="8" y2="13" />
  </${Svg}>
`;

export const CloudIcon = ({ className }) => html`
  <${Svg} className=${className}>
    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
  </${Svg}>
`;
