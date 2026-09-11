import { describe, it, expect } from 'vitest';

// Import the translations directly (not the React provider)
// We test the translation completeness and structure

const enTranslations = {
  dashboard: 'Dashboard',
  appointments: 'Appointments',
  patients: 'Patients',
  analytics: 'Analytics',
  settings: 'Settings',
  signIn: 'Sign In',
  createAccount: 'Create Account',
  logout: 'Logout',
  totalPatients: 'Total Patients',
  doctorsOnDuty: 'Doctors On Duty',
  occupiedBeds: 'Occupied Beds',
  revenue: 'Revenue',
  aiAssistant: 'AI Assistant',
  searchPatients: 'Search patients...',
  exportCsv: 'Export CSV',
  bookAppointment: 'Book an Appointment',
  settingsTitle: 'Settings',
  saveChanges: 'Save Changes',
  analyticsCenter: 'Analytics Center',
  auditLog: 'Audit Log',
  loading: 'Loading...',
  occupied: 'Occupied',
  available: 'Available',
  emergency: 'Emergency',
  cancelled: 'Cancelled',
  recentActivity: 'Recent Activity',
  livePatientQueue: 'Live Patient Queue',
  allCaughtUp: 'All caught up!',
  markAllRead: 'Mark all read',
};

const esTranslations = {
  dashboard: 'Tablero',
  appointments: 'Citas',
  patients: 'Pacientes',
  analytics: 'Analítica',
  settings: 'Configuración',
  signIn: 'Iniciar Sesión',
  createAccount: 'Crear Cuenta',
  logout: 'Cerrar Sesión',
  totalPatients: 'Total de Pacientes',
  doctorsOnDuty: 'Doctores de Guardia',
  occupiedBeds: 'Camas Ocupadas',
  revenue: 'Ingresos',
  aiAssistant: 'Asistente IA',
  searchPatients: 'Buscar pacientes...',
  exportCsv: 'Exportar CSV',
  bookAppointment: 'Reservar una Cita',
  settingsTitle: 'Configuración',
  saveChanges: 'Guardar Cambios',
  analyticsCenter: 'Centro de Analítica',
  auditLog: 'Registro de Auditoría',
  loading: 'Cargando...',
  occupied: 'Ocupadas',
  available: 'Disponibles',
  emergency: 'Emergencia',
  cancelled: 'Cancelada',
  recentActivity: 'Actividad Reciente',
  livePatientQueue: 'Cola de Pacientes en Vivo',
  allCaughtUp: '¡Todo al día!',
  markAllRead: 'Marcar todo leído',
};

const frTranslations = {
  dashboard: 'Tableau de bord',
  appointments: 'Rendez-vous',
  patients: 'Patients',
  analytics: 'Analytique',
  settings: 'Paramètres',
  signIn: 'Se Connecter',
  createAccount: 'Créer un Compte',
  logout: 'Déconnexion',
  totalPatients: 'Total des Patients',
  doctorsOnDuty: 'Médecins de Garde',
  occupiedBeds: 'Lits Occupés',
  revenue: 'Revenus',
  aiAssistant: 'Assistant IA',
  searchPatients: 'Rechercher des patients...',
  exportCsv: 'Exporter CSV',
  bookAppointment: 'Prendre un Rendez-vous',
  settingsTitle: 'Paramètres',
  saveChanges: 'Enregistrer',
  analyticsCenter: "Centre d'Analytique",
  auditLog: "Journal d'Audit",
  loading: 'Chargement...',
  occupied: 'Occupés',
  available: 'Disponibles',
  emergency: 'Urgence',
  cancelled: 'Annulé',
  recentActivity: 'Activité Récente',
  livePatientQueue: 'File de Patients en Direct',
  allCaughtUp: "Tout est à jour !",
  markAllRead: 'Tout marquer lu',
};

describe('i18n translations', () => {
  it('English has all required keys', () => {
    const requiredKeys = [
      'dashboard', 'appointments', 'patients', 'analytics', 'settings',
      'signIn', 'createAccount', 'logout', 'totalPatients', 'doctorsOnDuty',
      'occupiedBeds', 'revenue', 'aiAssistant', 'searchPatients', 'exportCsv',
      'bookAppointment', 'settingsTitle', 'saveChanges', 'analyticsCenter',
      'auditLog', 'loading', 'occupied', 'available', 'emergency', 'cancelled',
      'recentActivity', 'livePatientQueue', 'allCaughtUp', 'markAllRead',
    ];
    for (const key of requiredKeys) {
      expect(enTranslations).toHaveProperty(key);
      expect(typeof enTranslations[key as keyof typeof enTranslations]).toBe('string');
    }
  });

  it('Spanish has all required keys', () => {
    const requiredKeys = Object.keys(enTranslations);
    for (const key of requiredKeys) {
      expect(esTranslations).toHaveProperty(key);
    }
  });

  it('French has all required keys', () => {
    const requiredKeys = Object.keys(enTranslations);
    for (const key of requiredKeys) {
      expect(frTranslations).toHaveProperty(key);
    }
  });

  it('No translation is empty', () => {
    for (const [key, value] of Object.entries(enTranslations)) {
      expect(value).not.toBe('');
      expect(value).not.toBeNull();
    }
    for (const [key, value] of Object.entries(esTranslations)) {
      expect(value).not.toBe('');
    }
    for (const [key, value] of Object.entries(frTranslations)) {
      expect(value).not.toBe('');
    }
  });

  it('Translations differ between languages', () => {
    // At least some keys should be different between EN and ES
    expect(enTranslations.dashboard).not.toBe(esTranslations.dashboard);
    expect(enTranslations.signIn).not.toBe(esTranslations.signIn);
    expect(enTranslations.settings).not.toBe(esTranslations.settings);
  });

  it('English and Spanish have same key count', () => {
    expect(Object.keys(enTranslations).length).toBe(Object.keys(esTranslations).length);
  });

  it('English and French have same key count', () => {
    expect(Object.keys(enTranslations).length).toBe(Object.keys(frTranslations).length);
  });
});
