function Dasar({ className, children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function IkonCatat({ className }) {
  return (
    <Dasar className={className}>
      <rect x="4" y="3" width="16" height="18" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </Dasar>
  );
}

export function IkonStruk({ className }) {
  return (
    <Dasar className={className}>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 10l2 2 4-4" />
    </Dasar>
  );
}

export function IkonCek({ className }) {
  return (
    <Dasar className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.5l2.7 2.7L16 9.5" />
    </Dasar>
  );
}

export function IkonPeringatan({ className }) {
  return (
    <Dasar className={className}>
      <path d="M12 4l9 16H3z" />
      <path d="M12 10v4M12 17.2v.01" />
    </Dasar>
  );
}

export function IkonKunci({ className }) {
  return (
    <Dasar className={className}>
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </Dasar>
  );
}

export function IkonPutar({ className }) {
  return (
    <Dasar className={className}>
      <path d="M21 12a9 9 0 11-6.2-8.55" />
    </Dasar>
  );
}

export function IkonMinus({ className }) {
  return (
    <Dasar className={className}>
      <path d="M6 12h12" />
    </Dasar>
  );
}

export function IkonPlus({ className }) {
  return (
    <Dasar className={className}>
      <path d="M12 6v12M6 12h12" />
    </Dasar>
  );
}

export function IkonNaik({ className }) {
  return (
    <Dasar className={className}>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Dasar>
  );
}

export function IkonTurun({ className }) {
  return (
    <Dasar className={className}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </Dasar>
  );
}

export function IkonGrafik({ className }) {
  return (
    <Dasar className={className}>
      <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
    </Dasar>
  );
}

export function IkonUang({ className }) {
  return (
    <Dasar className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 9.2c-.6-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-1.9-.4-2.5-1.2M12 6.5V8M12 16v1.5" />
    </Dasar>
  );
}

export function IkonKotak({ className }) {
  return (
    <Dasar className={className}>
      <path d="M4 8l8-4 8 4v8l-8 4-8-4z" />
      <path d="M4 8l8 4 8-4M12 12v8" />
    </Dasar>
  );
}

export function IkonKalender({ className }) {
  return (
    <Dasar className={className}>
      <rect x="4" y="5" width="16" height="15" rx="3" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </Dasar>
  );
}

export function IkonChat({ className }) {
  return (
    <Dasar className={className}>
      <path d="M5 4h14a2 2 0 012 2v9a2 2 0 01-2 2h-8l-5 4v-4H5a2 2 0 01-2-2V6a2 2 0 012-2z" />
      <path d="M8 9h8M8 12.5h5" />
    </Dasar>
  );
}

export function IkonKirim({ className }) {
  return (
    <Dasar className={className}>
      <path d="M21 3L3 10.5l7 3 3 7z" />
      <path d="M10 13.5L21 3" />
    </Dasar>
  );
}
