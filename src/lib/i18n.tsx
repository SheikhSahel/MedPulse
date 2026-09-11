'use client';

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';

export type Locale = 'en' | 'es' | 'fr' | 'ar' | 'he';

// RTL languages
const RTL_LOCALES: Locale[] = ['ar', 'he'];

export function isRTL(locale: Locale): boolean {
  return RTL_LOCALES.includes(locale);
}

type TranslationKeys = {
  // Nav
  dashboard: string;
  appointments: string;
  patients: string;
  analytics: string;
  settings: string;
  queue: string;
  auditLog: string;
  // Sidebar
  hospitalOperations: string;
  role: string;
  roleDashboard: string;
  language: string;
  logout: string;
  logoutConfirm: string;
  logoutDesc: string;
  cancel: string;
  confirmLogout: string;
  signingOut: string;
  loggedOut: string;
  loggedOutMsg: string;
  logoutFailed: string;
  logoutFailedMsg: string;
  // TopNavbar
  switchRole: string;
  profile: string;
  roleAccount: string;
  // Stats
  totalPatients: string;
  doctorsOnDuty: string;
  occupiedBeds: string;
  revenue: string;
  fromLastWeek: string;
  // Doctor stats
  todayAppointments: string;
  inProgress: string;
  completed: string;
  waiting: string;
  // Charts
  appointmentsOverTime: string;
  departmentDistribution: string;
  bedOccupancyRate: string;
  revenueTrends: string;
  clickToSeeDetails: string;
  // AI Assistant
  aiAssistant: string;
  askAboutOps: string;
  contextAware: string;
  analyzingData: string;
  // Department drill-down
  departmentDetails: string;
  aboutDepartment: string;
  managedBy: string;
  bedsOccupied: string;
  appointmentStatus: string;
  scheduled: string;
  inProgressStatus: string;
  completedStatus: string;
  noItems: string;
  // Welcome header
  goodMorning: string;
  goodAfternoon: string;
  goodEvening: string;
  adminGreeting: string;
  doctorGreeting: string;
  patientGreeting: string;
  // Alert
  highOccupancy: string;
  highOccupancyMsg: string;
  dataUnavailable: string;
  dataUnavailableMsg: string;
  // Patient table
  searchPatients: string;
  exportCsv: string;
  addPatient: string;
  editPatient: string;
  deletePatient: string;
  noPatients: string;
  noResults: string;
  showing: string;
  of: string;
  page: string;
  previousPage: string;
  nextPage: string;
  // Patient detail
  dateOfBirth: string;
  gender: string;
  bloodType: string;
  email: string;
  phone: string;
  address: string;
  emergencyContact: string;
  medicalHistory: string;
  allergies: string;
  currentMedications: string;
  insurance: string;
  provider: string;
  policyNumber: string;
  lastVisit: string;
  // Appointment board
  weeklyCalendar: string;
  dragHint: string;
  sessions: string;
  // Appointment booking
  bookAppointment: string;
  bookDesc: string;
  inPerson: string;
  videoConsultation: string;
  selectDepartment: string;
  selectDoctor: string;
  preferredDoctor: string;
  appointmentDate: string;
  appointmentTime: string;
  additionalNotes: string;
  requestAppointment: string;
  booking: string;
  scheduledMsg: string;
  videoScheduledMsg: string;
  bookingFailed: string;
  bookingFailedMsg: string;
  missingFields: string;
  missingFieldsMsg: string;
  scheduleVideoCall: string;
  scheduling: string;
  // Settings
  settingsTitle: string;
  settingsDesc: string;
  saveChanges: string;
  saving: string;
  saved: string;
  profileTitle: string;
  fullName: string;
  appearance: string;
  light: string;
  dark: string;
  system: string;
  themeUpdated: string;
  notificationsTitle: string;
  notificationsDesc: string;
  emailNotifications: string;
  emailNotificationsDesc: string;
  pushNotifications: string;
  pushNotificationsDesc: string;
  smsAlerts: string;
  smsAlertsDesc: string;
  appointmentReminders: string;
  appointmentRemindersDesc: string;
  labResults: string;
  labResultsDesc: string;
  systemAlerts: string;
  systemAlertsDesc: string;
  marketingEmails: string;
  marketingEmailsDesc: string;
  securityAccess: string;
  securityDesc: string;
  twoFactor: string;
  twoFactorDesc: string;
  enabled: string;
  disabled: string;
  sessionTimeout: string;
  sessionTimeoutDesc: string;
  loginNotifications: string;
  loginNotificationsDesc: string;
  languageRegion: string;
  timezone: string;
  dangerZone: string;
  dangerZoneDesc: string;
  resetPassword: string;
  deleteAccount: string;
  // Analytics
  analyticsCenter: string;
  trackFlow: string;
  dateRange: string;
  thisWeek: string;
  lastWeek: string;
  thisMonth: string;
  lastMonth: string;
  thisQuarter: string;
  custom: string;
  comparisonMode: string;
  currentPeriod: string;
  previousPeriod: string;
  // Audit log
  auditLogTitle: string;
  auditLogDesc: string;
  trackAllActions: string;
  refresh: string;
  noAuditEntries: string;
  noAuditEntriesDesc: string;
  // Login
  smartHospitalDashboard: string;
  signIn: string;
  createAccount: string;
  backToSignIn: string;
  resetPasswordTitle: string;
  resetPasswordDesc: string;
  checkYourEmail: string;
  resetEmailSent: string;
  returnToSignIn: string;
  sendResetLink: string;
  sending: string;
  forgotPassword: string;
  selectRole: string;
  administrator: string;
  adminDesc: string;
  doctorRole: string;
  doctorRoleDesc: string;
  patientRole: string;
  patientRoleDesc: string;
  signingIn: string;
  creatingAccount: string;
  dontHaveAccount: string;
  signUp: string;
  alreadyHaveAccount: string;
  signInLink: string;
  demoHint: string;
  noAccountFound: string;
  incorrectPassword: string;
  emailInUse: string;
  weakPassword: string;
  invalidEmail: string;
  invalidCredential: string;
  tooManyRequests: string;
  somethingWrong: string;
  failedToSendReset: string;
  // Print
  printRecord: string;
  printReport: string;
  // PWA
  installApp: string;
  offlineMode: string;
  // Charts
  occupied: string;
  available: string;
  emergency: string;
  cancelled: string;
  // Days of week
  mon: string;
  tue: string;
  wed: string;
  thu: string;
  fri: string;
  sat: string;
  sun: string;
  loading: string;
  // NotificationPanel
  allCaughtUp: string;
  allNotificationsRead: string;
  notificationDismissed: string;
  markAllRead: string;
  noNewNotifications: string;
  viewAllNotifications: string;
  // ActivityTimeline
  recentActivity: string;
  // QueueIndicator
  livePatientQueue: string;
  live: string;
  callingPatient: string;
  paging: string;
  toReception: string;
  patientCheckedIn: string;
  hasBeenMoved: string;
  wait: string;
  mins: string;
  call: string;
  checkIn: string;
  queueEmpty: string;
  // Toast messages
  patientRemoved: string;
  patientRemovedMsg: string;
  exported: string;
  exportedMsg: string;
  patientUpdated: string;
  patientUpdatedMsg: string;
  saveFailed: string;
  saveFailedMsg: string;
  missingFieldsToast: string;
  missingFieldsToastMsg: string;
  reportScheduled: string;
  reportScheduledMsg: string;
  reportDeleted: string;
  reportDeletedMsg: string;
  testEmailSent: string;
  testEmailSentMsg: string;
  statusUpdated: string;
  invalidTransition: string;
  appointmentCancelled: string;
  appointmentCancelledMsg: string;
  cloudSaved: string;
  localSaved: string;
  passwordResetSent: string;
};

const translations: Record<Locale, TranslationKeys> = {
  en: {
    dashboard: 'Dashboard', appointments: 'Appointments', patients: 'Patients', analytics: 'Analytics', settings: 'Settings', queue: 'Queue', auditLog: 'Audit Log',
    hospitalOperations: 'Hospital Operations', role: 'Role', roleDashboard: 'Dashboard', language: 'Language', logout: 'Logout',
    logoutConfirm: 'Confirm Logout', logoutDesc: 'Are you sure you want to log out? You will need to sign in again to access your dashboard.', cancel: 'Cancel', confirmLogout: 'Logout', signingOut: 'Signing out...', loggedOut: 'Logged out', loggedOutMsg: 'You have been signed out.', logoutFailed: 'Error', logoutFailedMsg: 'Failed to sign out.',
    switchRole: 'Switch Role', profile: 'Profile', roleAccount: 'Account',
    totalPatients: 'Total Patients', doctorsOnDuty: 'Doctors On Duty', occupiedBeds: 'Occupied Beds', revenue: 'Revenue', fromLastWeek: 'from last week',
    todayAppointments: 'Today\'s Appointments', inProgress: 'In Progress', completed: 'Completed', waiting: 'waiting',
    appointmentsOverTime: 'Appointments Over Time', departmentDistribution: 'Department Distribution', bedOccupancyRate: 'Bed Occupancy Rate', revenueTrends: 'Revenue Trends', clickToSeeDetails: 'Click a bar to see department details',
    aiAssistant: 'AI Assistant', askAboutOps: 'Ask about operations, patients, revenue...', contextAware: 'Context-Aware', analyzingData: 'Analyzing data...',
    departmentDetails: 'Department Details', aboutDepartment: 'About this Department', managedBy: 'Managed by', bedsOccupied: 'beds occupied', appointmentStatus: 'Appointment Status',
    scheduled: 'Scheduled', inProgressStatus: 'In Progress', completedStatus: 'Completed', noItems: 'No items',
    goodMorning: 'Good morning', goodAfternoon: 'Good afternoon', goodEvening: 'Good evening',
    adminGreeting: 'Here\'s your hospital operations overview.', doctorGreeting: 'Here\'s your patient schedule for today.', patientGreeting: 'Manage your appointments and health records.',
    highOccupancy: 'High occupancy alert', highOccupancyMsg: 'ICU and Cardiology are above 80% capacity today.', dataUnavailable: 'Data unavailable', dataUnavailableMsg: 'Live dashboard data could not be loaded.',
    searchPatients: 'Search patients...', exportCsv: 'Export CSV', addPatient: 'Add Patient', editPatient: 'Edit Patient', deletePatient: 'Delete Patient', noPatients: 'No patients found.', noResults: 'No patients match', showing: 'Showing', of: 'of', page: 'Page', previousPage: 'Previous', nextPage: 'Next',
    dateOfBirth: 'Date of Birth', gender: 'Gender', bloodType: 'Blood Type', email: 'Email', phone: 'Phone', address: 'Address', emergencyContact: 'Emergency Contact', medicalHistory: 'Medical History', allergies: 'Allergies', currentMedications: 'Current Medications', insurance: 'Insurance', provider: 'Provider', policyNumber: 'Policy Number', lastVisit: 'Last Visit',
    weeklyCalendar: 'Weekly Calendar', dragHint: 'Drag cards between columns to update status.', sessions: 'sessions',
    bookAppointment: 'Book an Appointment', bookDesc: 'Choose a department and preferred time.', inPerson: 'In Person', videoConsultation: 'Video Consultation', selectDepartment: 'Select department', selectDoctor: 'Preferred doctor (optional)', preferredDoctor: 'Preferred doctor',
    appointmentDate: 'Appointment date', appointmentTime: 'Appointment time', additionalNotes: 'Additional notes (optional)', requestAppointment: 'Request Appointment', booking: 'Booking...', scheduledMsg: 'Your appointment is confirmed!', videoScheduledMsg: 'Video consultation scheduled!', bookingFailed: 'Booking failed', bookingFailedMsg: 'Could not book appointment. Please try again.', missingFields: 'Missing fields', missingFieldsMsg: 'Please fill in all required fields.', scheduleVideoCall: 'Schedule Video Call', scheduling: 'Scheduling...',
    settingsTitle: 'Settings', settingsDesc: 'Personalize notifications, access, and display preferences.', saveChanges: 'Save Changes', saving: 'Saving...', saved: 'Saved!',
    profileTitle: 'Profile', fullName: 'Full Name', appearance: 'Appearance', light: 'Light', dark: 'Dark', system: 'System', themeUpdated: 'Theme updated',
    notificationsTitle: 'Notifications', notificationsDesc: 'Manage alerts for admissions, bed availability, and critical cases.', emailNotifications: 'Email Notifications', emailNotificationsDesc: 'Receive updates via email', pushNotifications: 'Push Notifications', pushNotificationsDesc: 'Browser push alerts', smsAlerts: 'SMS Alerts', smsAlertsDesc: 'Critical alerts via text message', appointmentReminders: 'Appointment Reminders', appointmentRemindersDesc: 'Reminders 24h before appointments', labResults: 'Lab Results', labResultsDesc: 'Notifications when lab results are ready', systemAlerts: 'System Alerts', systemAlertsDesc: 'Critical system and infrastructure alerts', marketingEmails: 'Marketing Emails', marketingEmailsDesc: 'Product updates and newsletters',
    securityAccess: 'Security & Access', securityDesc: 'Role-based access, device management, and audit logs.', twoFactor: 'Two-Factor Authentication', twoFactorDesc: 'Add an extra layer of security to your account', enabled: 'Enabled', disabled: 'Disabled', sessionTimeout: 'Session Timeout', sessionTimeoutDesc: 'Auto-logout after inactivity', loginNotifications: 'Login Notifications', loginNotificationsDesc: 'Get notified of new sign-ins to your account',
    languageRegion: 'Language & Region', timezone: 'Timezone', dangerZone: 'Danger Zone', dangerZoneDesc: 'Irreversible actions for your account.', resetPassword: 'Reset Password', deleteAccount: 'Delete Account',
    analyticsCenter: 'Analytics Center', trackFlow: 'Track patient flow, revenue trends, and departmental distribution.', dateRange: 'Date Range', thisWeek: 'This Week', lastWeek: 'Last Week', thisMonth: 'This Month', lastMonth: 'Last Month', thisQuarter: 'This Quarter', custom: 'Custom', comparisonMode: 'Compare Periods', currentPeriod: 'Current Period', previousPeriod: 'Previous Period',
    auditLogTitle: 'Audit Log', auditLogDesc: 'Track all system actions and user activity', trackAllActions: 'Track all system actions and user activity', refresh: 'Refresh', noAuditEntries: 'No audit entries yet.', noAuditEntriesDesc: 'Actions will appear here as you use the system.',
    smartHospitalDashboard: 'Smart Hospital Operations Dashboard', signIn: 'Sign In', createAccount: 'Create Account', backToSignIn: 'Back to sign in', resetPasswordTitle: 'Reset Password', resetPasswordDesc: 'Enter your email and we\'ll send you a reset link.', checkYourEmail: 'Check your email', resetEmailSent: 'We sent a password reset link to', returnToSignIn: 'Return to sign in', sendResetLink: 'Send Reset Link', sending: 'Sending...', forgotPassword: 'Forgot password?', selectRole: 'Select Role', administrator: 'Administrator', adminDesc: 'Full hospital operations access', doctorRole: 'Doctor', doctorRoleDesc: 'Patient care and scheduling', patientRole: 'Patient', patientRoleDesc: 'Personal health records', signingIn: 'Signing in...', creatingAccount: 'Creating account...', dontHaveAccount: 'Don\'t have an account?', signUp: 'Sign up', alreadyHaveAccount: 'Already have an account?', signInLink: 'Sign in', demoHint: 'Use any email/password to create an account. Admin has full access.',
    noAccountFound: 'No account found with this email.', incorrectPassword: 'Incorrect password.', emailInUse: 'An account with this email already exists.', weakPassword: 'Password must be at least 6 characters.', invalidEmail: 'Please enter a valid email address.', invalidCredential: 'Invalid email or password. Please try again.', tooManyRequests: 'Too many attempts. Please try again later.', somethingWrong: 'Something went wrong. Please try again.', failedToSendReset: 'Failed to send reset email.',
    printRecord: 'Print Record', printReport: 'Print Report', installApp: 'Install App', offlineMode: 'Offline',
    occupied: 'Occupied', available: 'Available', emergency: 'Emergency', cancelled: 'Cancelled',
    mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun', loading: 'Loading...',
    allCaughtUp: 'All caught up!', allNotificationsRead: 'All notifications marked as read.', notificationDismissed: 'Notification dismissed', markAllRead: 'Mark all read', noNewNotifications: 'No new notifications', viewAllNotifications: 'View All Notifications',
    recentActivity: 'Recent Activity',
    livePatientQueue: 'Live Patient Queue', live: 'Live', callingPatient: 'Calling patient', paging: 'Paging', toReception: 'to the reception desk.', patientCheckedIn: 'Patient checked in', hasBeenMoved: 'has been moved from the queue.', wait: 'Wait', mins: 'mins',    call: 'Call', checkIn: 'Check in', queueEmpty: 'Queue is empty',
    // Toast messages
    patientRemoved: 'Patient removed', patientRemovedMsg: 'has been deleted.',
    exported: 'Exported', exportedMsg: 'patients exported to CSV.',
    patientUpdated: 'Patient updated', patientUpdatedMsg: "record has been saved.",
    saveFailed: 'Save failed', saveFailedMsg: 'Could not save settings.',
    missingFieldsToast: 'Missing fields', missingFieldsToastMsg: 'Please fill in all fields.',
    reportScheduled: 'Report scheduled', reportScheduledMsg: 'has been created.',
    reportDeleted: 'Report deleted', reportDeletedMsg: 'Scheduled report has been removed.',
    testEmailSent: 'Test email sent', testEmailSentMsg: 'A test report was sent to',
    statusUpdated: 'Status updated',
    invalidTransition: 'Invalid transition',
    appointmentCancelled: 'Appointment cancelled', appointmentCancelledMsg: "appointment has been cancelled.",
    cloudSaved: 'Preferences saved to the cloud.', localSaved: 'Preferences saved locally.',
    passwordResetSent: 'Check your email for a password reset link.',
  },
  es: {
    dashboard: 'Tablero', appointments: 'Citas', patients: 'Pacientes', analytics: 'Analítica', settings: 'Configuración', queue: 'Cola', auditLog: 'Registro de Auditoría',
    hospitalOperations: 'Operaciones del Hospital', role: 'Rol', roleDashboard: 'Tablero', language: 'Idioma', logout: 'Cerrar Sesión',
    logoutConfirm: 'Confirmar Cierre', logoutDesc: '¿Está seguro de que desea cerrar sesión?', cancel: 'Cancelar', confirmLogout: 'Cerrar Sesión', signingOut: 'Cerrando sesión...', loggedOut: 'Sesión cerrada', loggedOutMsg: 'Ha cerrado sesión correctamente.', logoutFailed: 'Error', logoutFailedMsg: 'Error al cerrar sesión.',
    switchRole: 'Cambiar Rol', profile: 'Perfil', roleAccount: 'Cuenta',
    totalPatients: 'Total de Pacientes', doctorsOnDuty: 'Doctores de Guardia', occupiedBeds: 'Camas Ocupadas', revenue: 'Ingresos', fromLastWeek: 'de la semana pasada',
    todayAppointments: 'Citas de Hoy', inProgress: 'En Progreso', completed: 'Completadas', waiting: 'esperando',
    appointmentsOverTime: 'Citas en el Tiempo', departmentDistribution: 'Distribución por Departamento', bedOccupancyRate: 'Tasa de Ocupación de Camas', revenueTrends: 'Tendencias de Ingresos', clickToSeeDetails: 'Haga clic en una barra para ver los detalles',
    aiAssistant: 'Asistente IA', askAboutOps: 'Pregunta sobre operaciones, pacientes, ingresos...', contextAware: 'Con Contexto', analyzingData: 'Analizando datos...',
    departmentDetails: 'Detalles del Departamento', aboutDepartment: 'Sobre este Departamento', managedBy: 'Gestionado por', bedsOccupied: 'camas ocupadas', appointmentStatus: 'Estado de Citas',
    scheduled: 'Programadas', inProgressStatus: 'En Progreso', completedStatus: 'Completadas', noItems: 'Sin elementos',
    goodMorning: 'Buenos días', goodAfternoon: 'Buenas tardes', goodEvening: 'Buenas noches',
    adminGreeting: 'Aquí está su resumen de operaciones del hospital.', doctorGreeting: 'Aquí está su programación de pacientes para hoy.', patientGreeting: 'Gestione sus citas y registros de salud.',
    highOccupancy: 'Alerta de alta ocupación', highOccupancyMsg: 'UCU y Cardiología están por encima del 80% de capacidad hoy.', dataUnavailable: 'Datos no disponibles', dataUnavailableMsg: 'No se pudieron cargar los datos del tablero.',
    searchPatients: 'Buscar pacientes...', exportCsv: 'Exportar CSV', addPatient: 'Agregar Paciente', editPatient: 'Editar Paciente', deletePatient: 'Eliminar Paciente', noPatients: 'No se encontraron pacientes.', noResults: 'Ningún paciente coincide', showing: 'Mostrando', of: 'de', page: 'Página', previousPage: 'Anterior', nextPage: 'Siguiente',
    dateOfBirth: 'Fecha de Nacimiento', gender: 'Género', bloodType: 'Tipo de Sangre', email: 'Correo', phone: 'Teléfono', address: 'Dirección', emergencyContact: 'Contacto de Emergencia', medicalHistory: 'Historial Médico', allergies: 'Alergias', currentMedications: 'Medicamentos Actuales', insurance: 'Seguro', provider: 'Proveedor', policyNumber: 'Número de Póliza', lastVisit: 'Última Visita',
    weeklyCalendar: 'Calendario Semanal', dragHint: 'Arrastre tarjetas entre columnas para actualizar el estado.', sessions: 'sesiones',
    bookAppointment: 'Reservar una Cita', bookDesc: 'Elija un departamento y hora preferida.', inPerson: 'En Persona', videoConsultation: 'Consulta por Video', selectDepartment: 'Seleccionar departamento', selectDoctor: 'Doctor preferido (opcional)', preferredDoctor: 'Doctor preferido',
    appointmentDate: 'Fecha de la cita', appointmentTime: 'Hora de la cita', additionalNotes: 'Notas adicionales (opcional)', requestAppointment: 'Solicitar Cita', booking: 'Reservando...', scheduledMsg: '¡Su cita está confirmada!', videoScheduledMsg: '¡Consulta por video programada!', bookingFailed: 'Error al reservar', bookingFailedMsg: 'No se pudo reservar la cita.', missingFields: 'Campos faltantes', missingFieldsMsg: 'Complete todos los campos requeridos.', scheduleVideoCall: 'Programar Videollamada', scheduling: 'Programando...',
    settingsTitle: 'Configuración', settingsDesc: 'Personalice notificaciones, acceso y preferencias.', saveChanges: 'Guardar Cambios', saving: 'Guardando...', saved: '¡Guardado!',
    profileTitle: 'Perfil', fullName: 'Nombre Completo', appearance: 'Apariencia', light: 'Claro', dark: 'Oscuro', system: 'Sistema', themeUpdated: 'Tema actualizado',
    notificationsTitle: 'Notificaciones', notificationsDesc: 'Gestione alertas de admisiones, disponibilidad de camas y casos críticos.', emailNotifications: 'Notificaciones por Email', emailNotificationsDesc: 'Reciba actualizaciones por correo', pushNotifications: 'Notificaciones Push', pushNotificationsDesc: 'Alertas del navegador', smsAlerts: 'Alertas SMS', smsAlertsDesc: 'Alertas críticas por texto', appointmentReminders: 'Recordatorios de Citas', appointmentRemindersDesc: 'Recordatorios 24h antes de las citas', labResults: 'Resultados de Laboratorio', labResultsDesc: 'Notificaciones cuando estén listos', systemAlerts: 'Alertas del Sistema', systemAlertsDesc: 'Alertas críticas del sistema', marketingEmails: 'Emails de Marketing', marketingEmailsDesc: 'Actualizaciones y newsletters',
    securityAccess: 'Seguridad y Acceso', securityDesc: 'Acceso basado en roles y registros de auditoría.', twoFactor: 'Autenticación de Dos Factores', twoFactorDesc: 'Añada una capa extra de seguridad', enabled: 'Habilitado', disabled: 'Deshabilitado', sessionTimeout: 'Tiempo de Sesión', sessionTimeoutDesc: 'Cerrar sesión automáticamente', loginNotifications: 'Notificaciones de Inicio', loginNotificationsDesc: 'Notificarme de nuevos inicios de sesión',
    languageRegion: 'Idioma y Región', timezone: 'Zona Horaria', dangerZone: 'Zona de Peligro', dangerZoneDesc: 'Acciones irreversibles para su cuenta.', resetPassword: 'Restablecer Contraseña', deleteAccount: 'Eliminar Cuenta',
    analyticsCenter: 'Centro de Analítica', trackFlow: 'Rastree el flujo de pacientes y tendencias de ingresos.', dateRange: 'Rango de Fechas', thisWeek: 'Esta Semana', lastWeek: 'Semana Pasada', thisMonth: 'Este Mes', lastMonth: 'Mes Pasado', thisQuarter: 'Este Trimestre', custom: 'Personalizado', comparisonMode: 'Comparar Períodos', currentPeriod: 'Período Actual', previousPeriod: 'Período Anterior',
    auditLogTitle: 'Registro de Auditoría', auditLogDesc: 'Rastree todas las acciones del sistema', trackAllActions: 'Rastree todas las acciones del sistema y actividad de usuarios', refresh: 'Actualizar', noAuditEntries: 'Sin entradas de auditoría.', noAuditEntriesDesc: 'Las acciones aparecerán aquí.',
    smartHospitalDashboard: 'Tablero Inteligente de Operaciones Hospitalarias', signIn: 'Iniciar Sesión', createAccount: 'Crear Cuenta', backToSignIn: 'Volver a iniciar sesión', resetPasswordTitle: 'Restablecer Contraseña', resetPasswordDesc: 'Ingrese su correo y le enviaremos un enlace.', checkYourEmail: 'Revise su correo', resetEmailSent: 'Enviamos un enlace a', returnToSignIn: 'Volver a iniciar sesión', sendResetLink: 'Enviar Enlace', sending: 'Enviando...', forgotPassword: '¿Olvidó su contraseña?', selectRole: 'Seleccionar Rol', administrator: 'Administrador', adminDesc: 'Acceso completo al hospital', doctorRole: 'Doctor', doctorRoleDesc: 'Atención al paciente y citas', patientRole: 'Paciente', patientRoleDesc: 'Registros de salud personales', signingIn: 'Iniciando sesión...', creatingAccount: 'Creando cuenta...', dontHaveAccount: '¿No tiene cuenta?', signUp: 'Registrarse', alreadyHaveAccount: '¿Ya tiene cuenta?', signInLink: 'Iniciar sesión', demoHint: 'Use cualquier correo/contraseña para crear una cuenta.',
    noAccountFound: 'No se encontró una cuenta con este correo.', incorrectPassword: 'Contraseña incorrecta.', emailInUse: 'Ya existe una cuenta con este correo.', weakPassword: 'La contraseña debe tener al menos 6 caracteres.', invalidEmail: 'Ingrese un correo válido.', invalidCredential: 'Correo o contraseña inválidos.', tooManyRequests: 'Demasiados intentos. Intente más tarde.', somethingWrong: 'Algo salió mal.', failedToSendReset: 'Error al enviar el correo.',
    printRecord: 'Imprimir Registro', printReport: 'Imprimir Informe', installApp: 'Instalar App', offlineMode: 'Sin Conexión',
    occupied: 'Ocupadas', available: 'Disponibles', emergency: 'Emergencia', cancelled: 'Cancelada',
    mon: 'Lun', tue: 'Mar', wed: 'Mié', thu: 'Jue', fri: 'Vie', sat: 'Sáb', sun: 'Dom', loading: 'Cargando...',
    allCaughtUp: '¡Todo al día!', allNotificationsRead: 'Todas las notificaciones marcadas como leídas.', notificationDismissed: 'Notificación descartada', markAllRead: 'Marcar todo leído', noNewNotifications: 'Sin notificaciones nuevas', viewAllNotifications: 'Ver Todas las Notificaciones',
    recentActivity: 'Actividad Reciente',
    livePatientQueue: 'Cola de Pacientes en Vivo', live: 'En Vivo', callingPatient: 'Llamando paciente', paging: 'Buscando', toReception: 'en la recepción.', patientCheckedIn: 'Paciente registrado', hasBeenMoved: 'ha sido movido de la cola.', wait: 'Espera', mins: 'min', call: 'Llamar', checkIn: 'Registrar',    queueEmpty: 'Cola vacía',
    patientRemoved: 'Paciente eliminado', patientRemovedMsg: 'ha sido eliminado.',
    exported: 'Exportado', exportedMsg: 'pacientes exportados a CSV.',
    patientUpdated: 'Paciente actualizado', patientUpdatedMsg: 'registro ha sido guardado.',
    saveFailed: 'Error al guardar', saveFailedMsg: 'No se pudieron guardar los ajustes.',
    missingFieldsToast: 'Campos faltantes', missingFieldsToastMsg: 'Complete todos los campos.',
    reportScheduled: 'Informe programado', reportScheduledMsg: 'ha sido creado.',
    reportDeleted: 'Informe eliminado', reportDeletedMsg: 'El informe programado ha sido eliminado.',
    testEmailSent: 'Correo de prueba enviado', testEmailSentMsg: 'Un informe de prueba fue enviado a',
    statusUpdated: 'Estado actualizado',
    invalidTransition: 'Transición inválida',
    appointmentCancelled: 'Cita cancelada', appointmentCancelledMsg: 'la cita ha sido cancelada.',
    cloudSaved: 'Preferencias guardadas en la nube.', localSaved: 'Preferencias guardadas localmente.',
    passwordResetSent: 'Revise su correo para un enlace de restablecimiento.',
  },
  fr: {
    dashboard: 'Tableau de bord', appointments: 'Rendez-vous', patients: 'Patients', analytics: 'Analytique', settings: 'Paramètres', queue: 'File d\'attente', auditLog: 'Journal d\'Audit',
    hospitalOperations: 'Opérations de l\'Hôpital', role: 'Rôle', roleDashboard: 'Tableau de bord', language: 'Langue', logout: 'Déconnexion',
    logoutConfirm: 'Confirmer la Déconnexion', logoutDesc: 'Êtes-vous sûr de vouloir vous déconnecter ?', cancel: 'Annuler', confirmLogout: 'Déconnexion', signingOut: 'Déconnexion...', loggedOut: 'Déconnecté', loggedOutMsg: 'Vous avez été déconnecté.', logoutFailed: 'Erreur', logoutFailedMsg: 'Échec de la déconnexion.',
    switchRole: 'Changer de Rôle', profile: 'Profil', roleAccount: 'Compte',
    totalPatients: 'Total des Patients', doctorsOnDuty: 'Médecins de Garde', occupiedBeds: 'Lits Occupés', revenue: 'Revenus', fromLastWeek: 'de la semaine dernière',
    todayAppointments: 'Rendez-vous du Jour', inProgress: 'En Cours', completed: 'Terminés', waiting: 'en attente',
    appointmentsOverTime: 'Rendez-vous dans le Temps', departmentDistribution: 'Distribution par Département', bedOccupancyRate: 'Taux d\'Occupation des Lits', revenueTrends: 'Tendances des Revenus', clickToSeeDetails: 'Cliquez sur une barre pour voir les détails',
    aiAssistant: 'Assistant IA', askAboutOps: 'Posez une question sur les opérations...', contextAware: 'Contextuel', analyzingData: 'Analyse des données...',
    departmentDetails: 'Détails du Département', aboutDepartment: 'À propos de ce Département', managedBy: 'Géré par', bedsOccupied: 'lits occupés', appointmentStatus: 'État des Rendez-vous',
    scheduled: 'Programmés', inProgressStatus: 'En Cours', completedStatus: 'Terminés', noItems: 'Aucun élément',
    goodMorning: 'Bonjour', goodAfternoon: 'Bon après-midi', goodEvening: 'Bonsoir',
    adminGreeting: 'Voici un aperçu des opérations de l\'hôpital.', doctorGreeting: 'Voici votre programme de patients pour aujourd\'hui.', patientGreeting: 'Gérez vos rendez-vous et dossiers médicaux.',
    highOccupancy: 'Alerte d\'occupation élevée', highOccupancyMsg: 'Les soins intensifs dépassent 80% de capacité.', dataUnavailable: 'Données indisponibles', dataUnavailableMsg: 'Les données n\'ont pas pu être chargées.',
    searchPatients: 'Rechercher des patients...', exportCsv: 'Exporter CSV', addPatient: 'Ajouter Patient', editPatient: 'Modifier Patient', deletePatient: 'Supprimer Patient', noPatients: 'Aucun patient trouvé.', noResults: 'Aucun patient ne correspond', showing: 'Affichage', of: 'sur', page: 'Page', previousPage: 'Précédent', nextPage: 'Suivant',
    dateOfBirth: 'Date de Naissance', gender: 'Genre', bloodType: 'Groupe Sanguin', email: 'Email', phone: 'Téléphone', address: 'Adresse', emergencyContact: 'Contact d\'Urgence', medicalHistory: 'Antécédents', allergies: 'Allergies', currentMedications: 'Médicaments Actuels', insurance: 'Assurance', provider: 'Fournisseur', policyNumber: 'Numéro de Police', lastVisit: 'Dernière Visite',
    weeklyCalendar: 'Calendrier Hebdomadaire', dragHint: 'Glissez les cartes entre les colonnes.', sessions: 'séances',
    bookAppointment: 'Prendre un Rendez-vous', bookDesc: 'Choisissez un département et l\'heure souhaitée.', inPerson: 'En Personne', videoConsultation: 'Consultation Vidéo', selectDepartment: 'Sélectionner un département', selectDoctor: 'Médecin préféré (optionnel)', preferredDoctor: 'Médecin préféré',
    appointmentDate: 'Date du rendez-vous', appointmentTime: 'Heure du rendez-vous', additionalNotes: 'Notes supplémentaires (optionnel)', requestAppointment: 'Demander un Rendez-vous', booking: 'Réservation...', scheduledMsg: 'Votre rendez-vous est confirmé !', videoScheduledMsg: 'Consultation vidéo programmée !', bookingFailed: 'Échec de la réservation', bookingFailedMsg: 'Impossible de réserver.', missingFields: 'Champs manquants', missingFieldsMsg: 'Veuillez remplir tous les champs requis.', scheduleVideoCall: 'Programmer un Appel Vidéo', scheduling: 'Programmation...',
    settingsTitle: 'Paramètres', settingsDesc: 'Personnalisez les notifications et préférences.', saveChanges: 'Enregistrer', saving: 'Enregistrement...', saved: 'Enregistré !',
    profileTitle: 'Profil', fullName: 'Nom Complet', appearance: 'Apparence', light: 'Clair', dark: 'Sombre', system: 'Système', themeUpdated: 'Thème mis à jour',
    notificationsTitle: 'Notifications', notificationsDesc: 'Gérez les alertes d\'admission et de disponibilité.', emailNotifications: 'Notifications Email', emailNotificationsDesc: 'Recevoir les mises à jour par email', pushNotifications: 'Notifications Push', pushNotificationsDesc: 'Alertes du navigateur', smsAlerts: 'Alertes SMS', smsAlertsDesc: 'Alertes critiques par SMS', appointmentReminders: 'Rappels de Rendez-vous', appointmentRemindersDesc: 'Rappels 24h avant', labResults: 'Résultats de Laboratoire', labResultsDesc: 'Notifications quand les résultats sont prêts', systemAlerts: 'Alertes Système', systemAlertsDesc: 'Alertes critiques du système', marketingEmails: 'Emails Marketing', marketingEmailsDesc: 'Mises à jour et newsletters',
    securityAccess: 'Sécurité et Accès', securityDesc: 'Accès basé sur les rôles et journaux d\'audit.', twoFactor: 'Authentification à Deux Facteurs', twoFactorDesc: 'Ajoutez une couche de sécurité', enabled: 'Activé', disabled: 'Désactivé', sessionTimeout: 'Expiration de Session', sessionTimeoutDesc: 'Déconnexion automatique', loginNotifications: 'Notifications de Connexion', loginNotificationsDesc: 'Être notifié des nouvelles connexions',
    languageRegion: 'Langue et Région', timezone: 'Fuseau Horaire', dangerZone: 'Zone de Danger', dangerZoneDesc: 'Actions irréversibles pour votre compte.', resetPassword: 'Réinitialiser le Mot de Passe', deleteAccount: 'Supprimer le Compte',
    analyticsCenter: 'Centre d\'Analytique', trackFlow: 'Suivez le flux de patients et les tendances des revenus.', dateRange: 'Période', thisWeek: 'Cette Semaine', lastWeek: 'Semaine Dernière', thisMonth: 'Ce Mois', lastMonth: 'Mois Dernier', thisQuarter: 'Ce Trimestre', custom: 'Personnalisé', comparisonMode: 'Comparer les Périodes', currentPeriod: 'Période Actuelle', previousPeriod: 'Période Précédente',
    auditLogTitle: 'Journal d\'Audit', auditLogDesc: 'Suivez toutes les actions du système', trackAllActions: 'Suivez toutes les actions du système et l\'activité utilisateur', refresh: 'Actualiser', noAuditEntries: 'Aucune entrée d\'audit.', noAuditEntriesDesc: 'Les actions apparaîtront ici.',
    smartHospitalDashboard: 'Tableau de Bord Intelligent des Opérations Hospitalières', signIn: 'Se Connecter', createAccount: 'Créer un Compte', backToSignIn: 'Retour à la connexion', resetPasswordTitle: 'Réinitialiser le Mot de Passe', resetPasswordDesc: 'Entrez votre email et nous vous enverrons un lien.', checkYourEmail: 'Vérifiez votre email', resetEmailSent: 'Nous avons envoyé un lien à', returnToSignIn: 'Retour à la connexion', sendResetLink: 'Envoyer le Lien', sending: 'Envoi...', forgotPassword: 'Mot de passe oublié ?', selectRole: 'Sélectionner le Rôle', administrator: 'Administrateur', adminDesc: 'Accès complet aux opérations', doctorRole: 'Médecin', doctorRoleDesc: 'Soins aux patients et planification', patientRole: 'Patient', patientRoleDesc: 'Dossiers de santé personnels', signingIn: 'Connexion...', creatingAccount: 'Création du compte...', dontHaveAccount: 'Pas encore de compte ?', signUp: 'S\'inscrire', alreadyHaveAccount: 'Déjà un compte ?', signInLink: 'Se connecter', demoHint: 'Utilisez n\'importe quel email/mot de passe pour créer un compte.',
    noAccountFound: 'Aucun compte trouvé avec cet email.', incorrectPassword: 'Mot de passe incorrect.', emailInUse: 'Un compte existe déjà avec cet email.', weakPassword: 'Le mot de passe doit contenir au moins 6 caractères.', invalidEmail: 'Veuillez entrer un email valide.', invalidCredential: 'Email ou mot de passe invalide.', tooManyRequests: 'Trop de tentatives. Réessayez plus tard.', somethingWrong: 'Une erreur s\'est produite.', failedToSendReset: 'Échec de l\'envoi du lien.',
    printRecord: 'Imprimer le Dossier', printReport: 'Imprimer le Rapport', installApp: 'Installer l\'App', offlineMode: 'Hors Ligne',
    occupied: 'Occupés', available: 'Disponibles', emergency: 'Urgence', cancelled: 'Annulé',
    mon: 'Lun', tue: 'Mar', wed: 'Mer', thu: 'Jeu', fri: 'Ven', sat: 'Sam', sun: 'Dim', loading: 'Chargement...',
    allCaughtUp: 'Tout est à jour !', allNotificationsRead: 'Toutes les notifications marquées comme lues.', notificationDismissed: 'Notification supprimée', markAllRead: 'Tout marquer lu', noNewNotifications: 'Aucune nouvelle notification', viewAllNotifications: 'Voir Toutes les Notifications',
    recentActivity: 'Activité Récente',
    livePatientQueue: 'File de Patients en Direct', live: 'En Direct', callingPatient: 'Appel du patient', paging: 'Mise en page', toReception: 'à la réception.', patientCheckedIn: 'Patient enregistré', hasBeenMoved: 'a été déplacé de la file.', wait: 'Attente', mins: 'min', call: 'Appeler', checkIn: 'Enregistrer',    queueEmpty: 'File vide',
    patientRemoved: 'Patient supprimé', patientRemovedMsg: 'a été supprimé.',
    exported: 'Exporté', exportedMsg: 'patients exportés en CSV.',
    patientUpdated: 'Patient modifié', patientUpdatedMsg: 'enregistrement a été sauvegardé.',
    saveFailed: 'Échec de la sauvegarde', saveFailedMsg: 'Impossible de sauvegarder les préférences.',
    missingFieldsToast: 'Champs manquants', missingFieldsToastMsg: 'Veuillez remplir tous les champs.',
    reportScheduled: 'Rapport programmé', reportScheduledMsg: 'a été créé.',
    reportDeleted: 'Rapport supprimé', reportDeletedMsg: 'Le rapport programmé a été supprimé.',
    testEmailSent: 'E-mail de test envoyé', testEmailSentMsg: 'Un rapport de test a été envoyé à',
    statusUpdated: 'Statut mis à jour',
    invalidTransition: 'Transition invalide',
    appointmentCancelled: 'Rendez-vous annulé', appointmentCancelledMsg: 'le rendez-vous a été annulé.',
    cloudSaved: 'Préférences sauvegardées dans le cloud.', localSaved: 'Préférences sauvegardées localement.',
    passwordResetSent: 'Vérifiez votre e-mail pour un lien de réinitialisation.',
  },
  ar: {
    dashboard: 'لوحة التحكم', appointments: 'المواعيد', patients: 'المرضى', analytics: 'التحليلات', settings: 'الإعدادات', queue: 'القائمة', auditLog: 'سجل التدقيق',
    hospitalOperations: 'عمليات المستشفى', role: 'الدور', roleDashboard: 'لوحة التحكم', language: 'اللغة', logout: 'تسجيل الخروج',
    logoutConfirm: 'تأكيد تسجيل الخروج', logoutDesc: 'هل أنت متأكد من تسجيل الخروج؟', cancel: 'إلغاء', confirmLogout: 'تسجيل الخروج', signingOut: 'جاري تسجيل الخروج...', loggedOut: 'تم تسجيل الخروج', loggedOutMsg: 'تم تسجيل خروجك.', logoutFailed: 'خطأ', logoutFailedMsg: 'فشل في تسجيل الخروج.',
    switchRole: 'تغيير الدور', profile: 'الملف الشخصي', roleAccount: 'الحساب',
    totalPatients: 'إجمالي المرضى', doctorsOnDuty: 'الأطباء المناوبون', occupiedBeds: 'الأسرّة المشغولة', revenue: 'الإيرادات', fromLastWeek: 'من الأسبوع الماضي',
    todayAppointments: 'مواعيد اليوم', inProgress: 'قيد التنفيذ', completed: 'مكتمل', waiting: 'في الانتظار',
    appointmentsOverTime: 'المواعيد عبر الوقت', departmentDistribution: 'التوزيع حسب القسم', bedOccupancyRate: 'معدل إشغال الأسرّة', revenueTrends: 'اتجاهات الإيرادات', clickToSeeDetails: 'انقر على عمود لرؤية التفاصيل',
    aiAssistant: 'المساعد الذكي', askAboutOps: 'اسأل عن العمليات والمرضى وال الإيرادات...', contextAware: 'مدعوم بالسياق', analyzingData: 'تحليل البيانات...',
    departmentDetails: 'تفاصيل القسم', aboutDepartment: 'عن هذا القسم', managedBy: 'يديره', bedsOccupied: 'أسرّة مشغولة', appointmentStatus: 'حالة الموعد',
    scheduled: 'مجدول', inProgressStatus: 'قيد التنفيذ', completedStatus: 'مكتمل', noItems: 'لا عناصر',
    goodMorning: 'صباح الخير', goodAfternoon: 'مساء الخير', goodEvening: 'مساء الخير',
    adminGreeting: 'نظرة عامة على عمليات المستشفى.', doctorGreeting: 'جدول مرضاك ل اليوم.', patientGreeting: 'إدارة مواعيدك وسجلاتك الصحية.',
    highOccupancy: 'تنبيه اشغال عالي', highOccupancyMsg: 'العناية المركزة والقلب فوق 80% اليوم.', dataUnavailable: 'البيانات غير متاحة', dataUnavailableMsg: 'تعذر تحميل بيانات لوحة التحكم.',
    searchPatients: 'بحث في المرضى...', exportCsv: 'تصدير CSV', addPatient: 'إضافة مريض', editPatient: 'تعديل المريض', deletePatient: 'حذف المريض', noPatients: 'لم يتم العثور على مرضى.', noResults: 'لا يوجد مرضى متطابقين', showing: 'عرض', of: 'من', page: 'صفحة', previousPage: 'السابق', nextPage: 'التالي',
    dateOfBirth: 'تاريخ الميلاد', gender: 'الجنس', bloodType: 'فصيلة الدم', email: 'البريد الإلكتروني', phone: 'الهاتف', address: 'العنوان', emergencyContact: 'جهة الاتصال الطارئ', medicalHistory: 'التاريخ الطبي', allergies: 'الحساسية', currentMedications: 'الأدوية الحالية', insurance: 'التأمين', provider: 'المزود', policyNumber: 'رقم البوليصة', lastVisit: 'آخر زيارة',
    weeklyCalendar: 'التقويم الأسبوعي', dragHint: 'اسحب البطاقات بين الأعمدة لتحديث الحالة.', sessions: 'جلسات',
    bookAppointment: 'حجز موعد', bookDesc: 'اختر قسماً ووقتاً مفضلاً.', inPerson: 'شخصياً', videoConsultation: 'استشارة بالفيديو', selectDepartment: 'اختر القسم', selectDoctor: 'الطبيب المفضل (اختياري)', preferredDoctor: 'الطبيب المفضل',
    appointmentDate: 'تاريخ الموعد', appointmentTime: 'وقت الموعد', additionalNotes: 'ملاحظات إضافية (اختياري)', requestAppointment: 'طلب موعد', booking: 'جاري الحجز...', scheduledMsg: 'تم تأكيد موعدك!', videoScheduledMsg: 'تم جدولة الاستشارة بالفيديو!', bookingFailed: 'فشل الحجز', bookingFailedMsg: 'تعذر حجز الموعد.', missingFields: 'حقول مفقودة', missingFieldsMsg: 'يرجى ملء جميع الحقول المطلوبة.', scheduleVideoCall: 'جدولة مكالمة فيديو', scheduling: 'جاري الجدولة...',
    settingsTitle: 'الإعدادات', settingsDesc: 'تخصيص الإشعارات والوصول والعرض.', saveChanges: 'حفظ التغييرات', saving: 'جاري الحفظ...', saved: 'تم الحفظ!',
    profileTitle: 'الملف الشخصي', fullName: 'الاسم الكامل', appearance: 'المظهر', light: 'فاتح', dark: 'داكن', system: 'النظام', themeUpdated: 'تم تحديث المظهر',
    notificationsTitle: 'الإشعارات', notificationsDesc: 'إدارة التنبيهات.', emailNotifications: 'إشعارات البريد', emailNotificationsDesc: 'استلام التحديثات عبر البريد', pushNotifications: 'الإشعارات الفورية', pushNotificationsDesc: 'تنبيهات المتصفح', smsAlerts: 'تنبيهات SMS', smsAlertsDesc: 'تنبيهات حرجة عبر النص', appointmentReminders: 'تذكيرات المواعيد', appointmentRemindersDesc: 'تذكير قبل 24 ساعة', labResults: 'نتائج المختبر', labResultsDesc: 'إشعارات عند جاهزية النتائج', systemAlerts: 'تنبيهات النظام', systemAlertsDesc: 'تنبيهات النظام الحرجة', marketingEmails: 'رسائل تسويقية', marketingEmailsDesc: 'تحديثات ونشرات',
    securityAccess: 'الأمان والوصول', securityDesc: 'الوصول حسب الأدوار.', twoFactor: 'المصادقة الثنائية', twoFactorDesc: 'أضف طبقة أمان إضافية', enabled: 'مفعل', disabled: 'معطل', sessionTimeout: 'انتهاء الجلسة', sessionTimeoutDesc: 'تسجيل خروج تلقائي', loginNotifications: 'إشعارات تسجيل الدخول', loginNotificationsDesc: 'إشعار عند تسجيل الدخول',
    languageRegion: 'اللغة والمنطقة', timezone: 'المنطقة الزمنية', dangerZone: 'منطقة الخطر', dangerZoneDesc: 'إجراءات لا رجعة فيها.', resetPassword: 'إعادة تعيين كلمة المرور', deleteAccount: 'حذف الحساب',
    analyticsCenter: 'مركز التحليلات', trackFlow: 'تتبع تدفق المرضى واتجاهات الإيرادات.', dateRange: 'نطاق التاريخ', thisWeek: 'هذا الأسبوع', lastWeek: 'الأسبوع الماضي', thisMonth: 'هذا الشهر', lastMonth: 'الشهر الماضي', thisQuarter: 'هذا الربع', custom: 'مخصص', comparisonMode: 'مقارنة الفترات', currentPeriod: 'الفترة الحالية', previousPeriod: 'الفترة السابقة',
    auditLogTitle: 'سجل التدقيق', auditLogDesc: 'تتبع جميع إجراءات النظام', trackAllActions: 'تتبع جميع الإجراءات', refresh: 'تحديث', noAuditEntries: 'لا توجد سجلات بعد.', noAuditEntriesDesc: 'ستظهر الإجراءات هنا.',
    smartHospitalDashboard: 'لوحة تحكم المستشفى الذكية', signIn: 'تسجيل الدخول', createAccount: 'إنشاء حساب', backToSignIn: 'العودة لتسجيل الدخول', resetPasswordTitle: 'إعادة تعيين كلمة المرور', resetPasswordDesc: 'أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين.', checkYourEmail: 'تحقق من بريدك', resetEmailSent: 'أرسلنا رابط إعادة التعيين إلى', returnToSignIn: 'العودة لتسجيل الدخول', sendResetLink: 'إرسال الرابط', sending: 'إرسال...', forgotPassword: 'نسيت كلمة المرور؟', selectRole: 'اختر الدور', administrator: 'مدير', adminDesc: 'وصول كامل للعمليات', doctorRole: 'طبيب', doctorRoleDesc: 'رعاية المرضى والجدولة', patientRole: 'مريض', patientRoleDesc: 'السجلات الصحية الشخصية', signingIn: 'جاري تسجيل الدخول...', creatingAccount: 'جاري إنشاء الحساب...', dontHaveAccount: 'ليس لديك حساب؟', signUp: 'إنشاء حساب', alreadyHaveAccount: 'لديك حساب بالفعل؟', signInLink: 'تسجيل الدخول', demoHint: 'استخدم أي بريد/كلمة مرور لإنشاء حساب.',
    noAccountFound: 'لم يتم العثور على حساب بهذا البريد.', incorrectPassword: 'كلمة مرور غير صحيحة.', emailInUse: 'يوجد حساب بهذا البريد بالفعل.', weakPassword: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل.', invalidEmail: 'يرجى إدخال بريد إلكتروني صالح.', invalidCredential: 'بريد أو كلمة مرور غير صالحة.', tooManyRequests: 'محاولات كثيرة. حاول لاحقاً.', somethingWrong: 'حدث خطأ ما.', failedToSendReset: 'فشل في إرسال البريد.',
    printRecord: 'طباعة السجل', printReport: 'طباعة التقرير', installApp: 'تثبيت التطبيق', offlineMode: 'غير متصل',
    occupied: 'مشغولة', available: 'متاحة', emergency: 'طوارئ', cancelled: 'ملغاة',
    mon: 'الإثنين', tue: 'الثلاثاء', wed: 'الأربعاء', thu: 'الخميس', fri: 'الجمعة', sat: 'السبت', sun: 'الأحد', loading: 'جاري التحميل...',
    allCaughtUp: 'كل شيء محدث!', allNotificationsRead: 'تم تحديد كل الإشعارات كمقروءة.', notificationDismissed: 'تم رفض الإشعار', markAllRead: 'تحديد الكل كمقروء', noNewNotifications: 'لا إشعارات جديدة', viewAllNotifications: 'عرض جميع الإشعارات',
    recentActivity: 'النشاط الأخير',
    livePatientQueue: 'قائمة المرضى المباشرة', live: 'مباشر', callingPatient: 'استدعاء المريض', paging: 'جاري البحث', toReception: 'إلى الاستقبال.', patientCheckedIn: 'تم تسجيل المريض', hasBeenMoved: 'تم نقله من القائمة.', wait: 'انتظار', mins: 'دقيقة', call: 'اتصال', checkIn: 'تسجيل',    queueEmpty: 'القائمة فارغة',
    patientRemoved: 'تم حذف المريض', patientRemovedMsg: 'تم حذفه.',
    exported: 'تم التصدير', exportedMsg: 'مرضى تم تصديرهم إلى CSV.',
    patientUpdated: 'تم تحديث المريض', patientUpdatedMsg: 'تم حفظ السجل.',
    saveFailed: 'فشل الحفظ', saveFailedMsg: 'تعذر حفظ الإعدادات.',
    missingFieldsToast: 'حقول مفقودة', missingFieldsToastMsg: 'يرجى ملء جميع الحقول.',
    reportScheduled: 'تم جدولة التقرير', reportScheduledMsg: 'تم إنشاؤه.',
    reportDeleted: 'تم حذف التقرير', reportDeletedMsg: 'تم حذف التقرير المجدول.',
    testEmailSent: 'تم إرسال بريد اختبار', testEmailSentMsg: 'تم إرسال تقرير اختبار إلى',
    statusUpdated: 'تم تحديث الحالة',
    invalidTransition: 'انتقال غير صالح',
    appointmentCancelled: 'تم إلغاء الموعد', appointmentCancelledMsg: 'تم إلغاء الموعد.',
    cloudSaved: 'تم حفظ التفضيلات في السحابة.', localSaved: 'تم حفظ التفضيلات محلياً.',
    passwordResetSent: 'تحقق من بريدك لرابط إعادة التعيين.',
  },
  he: {
    dashboard: 'לוח בקרה', appointments: 'תורים', patients: 'מטופלים', analytics: 'ניתוח נתונים', settings: 'הגדרות', queue: 'תור', auditLog: 'יומן ביקורת',
    hospitalOperations: 'תפעול בית החולים', role: 'תפקיד', roleDashboard: 'לוח בקרה', language: 'שפה', logout: 'התנתקות',
    logoutConfirm: 'אישור התנתקות', logoutDesc: 'אתה בטוח שברצונך להתנתק?', cancel: 'ביטול', confirmLogout: 'התנתקות', signingOut: 'מתנתק...', loggedOut: 'מנותק', loggedOutMsg: 'إنت.', logoutFailed: 'שגיאה', logoutFailedMsg: 'נכשלה ההתנתקות.',
    switchRole: 'החלף תפקיד', profile: 'פרופיל', roleAccount: 'חשבון',
    totalPatients: 'סה"כ מטופלים', doctorsOnDuty: 'רופאים בתורנות', occupiedBeds: 'מיטות תפוסות', revenue: 'הכנסות', fromLastWeek: 'מהשבוע שעבר',
    todayAppointments: 'תורים להיום', inProgress: 'בטיפול', completed: 'הושלם', waiting: 'ממתין',
    appointmentsOverTime: 'תורים לאורך הזמן', departmentDistribution: 'חלוקה לפי מחלקה', bedOccupancyRate: 'שיעור תפוסת מיטות', revenueTrends: 'מגמות הכנסות', clickToSeeDetails: 'לחץ על עמודה לפרטים',
    aiAssistant: 'עוזר AI', askAboutOps: 'שאל על תפעול מטופלים הכנסות...', contextAware: 'מותאם הקשר', analyzingData: 'מנתח נתונים...',
    departmentDetails: 'פרטי מחלקה', aboutDepartment: 'אודות מחלקה זו', managedBy: 'מנוהל על ידי', bedsOccupied: 'מיטות תפוסות', appointmentStatus: 'סטטוס תור',
    scheduled: 'מתוזמן', inProgressStatus: 'בטיפול', completedStatus: 'הושלם', noItems: 'פריטים',
    goodMorning: 'בוקר טוב', goodAfternoon: 'צהריים טובים', goodEvening: 'ערב טוב',
    adminGreeting: 'סקירת תפעול בית החולים.', doctorGreeting: 'לוח הזמנים של מטופליך להיום.', patientGreeting: 'ניהול תורים ורישומי בריאות.',
    highOccupancy: ' התראה תפוסה גבוהה', highOccupancyMsg: 'טיפול נמרץ וכירורגיה מעל 80% היום.', dataUnavailable: 'נתונים לא זמינים', dataUnavailableMsg: 'לא ניתן לטעון נתוני לוח הבקרה.',
    searchPatients: 'חיפוש מטופלים...', exportCsv: 'ייצוא CSV', addPatient: 'הוסף מטופל', editPatient: 'ערוך מטופל', deletePatient: 'מחק מטופל', noPatients: 'לא נמצאו מטופלים.', noResults: 'אין מטופלים התואמים', showing: 'מציג', of: 'מתוך', page: 'עמוד', previousPage: 'הקודם', nextPage: 'הבא',
    dateOfBirth: 'תאריך לידה', gender: 'מגדר', bloodType: 'סוג דם', email: 'דוא"ל', phone: 'טלפון', address: 'כתובת', emergencyContact: 'איש קשר חירום', medicalHistory: 'היסטוריה רפואית', allergies: 'אלרגיות', currentMedications: 'תרופות נוכחיות', insurance: 'ביטוח', provider: 'ספק', policyNumber: 'מספר פוליסה', lastVisit: 'ביקור אחרון',
    weeklyCalendar: 'לוח שנה שבועי', dragHint: 'גרור כרטיסים בין עמודות לעדכון סטטוס.', sessions: 'Sessions',
    bookAppointment: 'הזמנת תור', bookDesc: 'בחר מחלקה ושעה מועדפת.', inPerson: 'פנים אל פנים', videoConsultation: 'ייעוץ בווידאו', selectDepartment: 'בחר מחלקה', selectDoctor: 'רופא מועדף (אופציונלי)', preferredDoctor: 'רופא מועדף',
    appointmentDate: 'תאריך התור', appointmentTime: 'שעת התור', additionalNotes: 'הערות נוספות (אופציונלי)', requestAppointment: 'בקש תור', booking: 'מזמין...', scheduledMsg: 'התור שלך אושר!', videoScheduledMsg: 'ייעוץ הווידאו תוזמן!', bookingFailed: 'ההזמנה נכשלה', bookingFailedMsg: 'לא ניתן להזמין תור.', missingFields: 'שדות חסרים', missingFieldsMsg: 'מלא את כל השדות הנדרשים.', scheduleVideoCall: 'תזמן שיחת וידאו', scheduling: 'מתזמן...',
    settingsTitle: 'הגדרות', settingsDesc: 'התאמה אישית של התראותגישהתצוגה.', saveChanges: 'שמור שינויים', saving: 'שומר...', saved: 'נשמר!',
    profileTitle: 'פרופיל', fullName: 'שם מלא', appearance: 'מראה', light: 'בהיר', dark: 'כהה', system: 'מערכת', themeUpdated: 'ה外表 עודכן',
    notificationsTitle: 'התראות', notificationsDesc: 'ניהול התראות.', emailNotifications: 'התראות דוא"ל', emailNotificationsDesc: 'קבל עדכונים בדוא"ל', pushNotifications: 'התראות דחיפה', pushNotificationsDesc: 'התראות דפדפן', smsAlerts: 'התראות SMS', smsAlertsDesc: 'התראות קריטיות ב-SMS', appointmentReminders: 'תזכורות תורים', appointmentRemindersDesc: 'תזכורת 24 שעות לפני', labResults: 'תוצאות מעבדה', labResultsDesc: 'התראות כשתוצאות מוכנות', systemAlerts: 'התראות מערכת', systemAlertsDesc: 'התראות מערכת קריטיות', marketingEmails: 'דוא"ל שיווקי', marketingEmailsDesc: 'עדכונים וניוזלטרים',
    securityAccess: 'אבטחהגישה', securityDesc: 'גישה לפי תפקידים.', twoFactor: 'אימות דו-גורמי', twoFactorDesc: 'הוסף שכבת אבטחה', enabled: 'מופעל', disabled: 'מושבת', sessionTimeout: 'פגישתSession Timeout', sessionTimeoutDesc: 'התנתקות אוטומטית', loginNotifications: 'התראות כניסה', loginNotificationsDesc: 'התראות על כניסות חדשות',
    languageRegion: 'שפה ואזור', timezone: 'אזור זמן', dangerZone: 'אזור סכנה', dangerZoneDesc: 'פעולות בלתי הפיכות.', resetPassword: 'איפוס סיסמה', deleteAccount: 'מחק חשבון',
    analyticsCenter: 'מרכז ניתוח נתונים', trackFlow: 'עקוב אחר תנועת מטופלים והכנסות.', dateRange: 'טווח תאריכים', thisWeek: 'השבוע', lastWeek: 'השבוע שעבר', thisMonth: 'החודש', lastMonth: 'החודש שעבר', thisQuarter: 'הרבעון', custom: 'מותאם אישית', comparisonMode: 'השווה תקופות', currentPeriod: 'תקופה נוכחית', previousPeriod: 'תקופה קודמת',
    auditLogTitle: 'יומן ביקורת', auditLogDesc: 'עקוב אחר כל פעולות המערכת', trackAllActions: 'עקוב אחר כל הפעולות', refresh: 'רענן', noAuditEntries: 'אין רשומות ביקורת עדיין.', noAuditEntriesDesc: 'פעולות יופיעו כאן.',
    smartHospitalDashboard: 'לוח בקרה חכם לבית החולים', signIn: 'כניסה', createAccount: 'צור חשבון', backToSignIn: 'חזרה לכניסה', resetPasswordTitle: 'איפוס סיסמה', resetPasswordDesc: 'הזן את הדוא"ל שלך ונשלח לך קישור.', checkYourEmail: 'בדוק את הדוא"ל', resetEmailSent: 'שלחנו קישור איפוס אל', returnToSignIn: 'חזרה לכניסה', sendResetLink: 'שלח קישור', sending: 'שולח...', forgotPassword: 'שכחת סיסמה?', selectRole: 'בחר תפקיד', administrator: 'מנהל', adminDesc: 'גישה מלאה לתפעול', doctorRole: 'רופא', doctorRoleDesc: 'טיפול מטופלים ותיזמorphism', patientRole: 'מטופל', patientRoleDesc: 'רישומי בריאות אישיים', signingIn: 'נכנס...', creatingAccount: 'יוצר חשבון...', dontHaveAccount: 'אין לך חשבון?', signUp: 'הרשם', alreadyHaveAccount: 'כבר יש לך חשבון?', signInLink: 'כניסה', demoHint: 'השתמש בכל דוא"ל/סיסמה ליצירת חשבון.',
    noAccountFound: 'לא נמצא חשבון עם דוא"ל זה.', incorrectPassword: 'סיסמה שגויה.', emailInUse: 'כבר יש חשבון עם דוא"ל זה.', weakPassword: 'הסיסמה חייבת להיות לפחות 6 תווים.', invalidEmail: 'הזן דוא"ל תקין.', invalidCredential: 'דוא"ל או סיסמה לא תקינים.', tooManyRequests: 'יותר מדי ניסיונות. נסה מאוחר יותר.', somethingWrong: 'משהו השתבש.', failedToSendReset: 'נכשל בשליחת הדוא"ל.',
    printRecord: 'הדפס רשומה', printReport: 'הדפס דוח', installApp: 'התקן אפליקציה', offlineMode: 'לא מקוון',
    occupied: 'תפוסות', available: 'זמינות', emergency: 'חירום', cancelled: 'בוטל',
    mon: 'שני', tue: 'שלישי', wed: 'רביעי', thu: 'חמישי', fri: 'שישי', sat: 'שבת', sun: 'ראשון', loading: 'טוען...',
    allCaughtUp: 'הכל מעודכן!', allNotificationsRead: 'כל ההתראות סומנו כנקראו.', notificationDismissed: 'הועתק', markAllRead: 'סמן הכל כנקרא', noNewNotifications: 'אין התראות חדשות', viewAllNotifications: 'צפה בכל ההתראות',
    recentActivity: 'פעילות אחרונה',
    livePatientQueue: 'תור מטופלים חי', live: 'חי', callingPatient: 'קורא למטופל', paging: 'מחפש', toReception: 'לקבלה.', patientCheckedIn: 'המטופל נרשם', hasBeenMoved: 'הועבר מהתור.', wait: 'המתנה', mins: 'דק', call: 'התקשר', checkIn: 'רישום',    queueEmpty: 'התור ריק',
    patientRemoved: 'מטופל נמחק', patientRemovedMsg: 'נמחק.',
    exported: 'yoetzar', exportedMsg: 'מטופלים יוצאו ל-CSV.',
    patientUpdated: 'מטופל עודכן', patientUpdatedMsg: 'הרשומה נשמרה.',
    saveFailed: 'שמירה נכשלה', saveFailedMsg: 'לא ניתן לשמור את ההגדרות.',
    missingFieldsToast: 'שדות חסרים', missingFieldsToastMsg: 'מלא את כל השדות.',
    reportScheduled: 'דוח תוזמן', reportScheduledMsg: 'נוצר.',
    reportDeleted: 'דוח נמחק', reportDeletedMsg: 'הדוח המתוכנן נמחק.',
    testEmailSent: 'דוא"ל בדיקה נשלח', testEmailSentMsg: 'דוח בדיקה נשלח אל',
    statusUpdated: 'סטטוס עודכן',
    invalidTransition: 'מעבר לא חוקי',
    appointmentCancelled: 'תור בוטל', appointmentCancelledMsg: 'התור בוטל.',
    cloudSaved: 'ההגדרות נשמרו בענן.', localSaved: 'ההגדרות נשמרו מקומית.',
    passwordResetSent: 'בדוק את הדוא"ל לקישור איפוס סיסמה.',
  },
};

// Auto-detect browser language on first visit
function detectBrowserLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  
  const saved = localStorage.getItem('medpulse-locale') as Locale;
  if (saved) return saved;
  
  const browserLang = navigator.language.split('-')[0];
  const supportedLocales: Locale[] = ['en', 'es', 'fr', 'ar', 'he'];
  if (supportedLocales.includes(browserLang as Locale)) {
    return browserLang as Locale;
  }
  return 'en';
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationKeys;
  dir: 'ltr' | 'rtl';
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectBrowserLocale);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== 'undefined') {
      localStorage.setItem('medpulse-locale', l);
      // Update document direction for RTL support
      document.documentElement.dir = isRTL(l) ? 'rtl' : 'ltr';
      document.documentElement.lang = l;
    }
  }, []);

  // Set initial direction on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.dir = isRTL(locale) ? 'rtl' : 'ltr';
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const dir = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: translations[locale], dir }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}
