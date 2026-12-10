// src/routes/index.ts
import { Router } from 'express';
import { prisma } from '../db';

// Clinic
import { ClinicRoutes } from './Clinic.Routes';
import { ClinicControllers } from '../Controllers/ClinicControllers';
import { ClinicRepository } from '../repository/ClinicRepository';
import { CreateClinicUsecase } from '../usecases/clinic/CreateClinicUsecase';
import { UpdateClinicUsecase } from '../usecases/clinic/UpdateClinicUsecase';
import { DeleteClinicUsecase } from '../usecases/clinic/DeleteClinicUsecase';
import { GetClinicUsecase } from '../usecases/clinic/GetClinicUsecase';

// User
import { UserRoutes } from './User.Routes';
import { UserController } from '../Controllers/UserControllers';
import { UserRepository } from '../repository/userRepository';
import { CreateUserUsecase } from '../usecases/user/CreateUserUsecase';
import { UpdateUserUsecase } from '../usecases/user/UpdateUserUsecase';
import { DeleteUserUsecase } from '../usecases/user/DeleteUserUsecase';
import { GetUserUsecase } from '../usecases/user/GetUserUsecase';

// Doctor
import { DoctorRoutes } from './Doctor.Routes';
import { DoctorController } from '../Controllers/DoctorController';
import { DoctorRepository } from '../repository/DoctorRepository';
import { CreateDoctorUsecase } from '../usecases/doctor/CreateDoctorUsecase';
import { getDoctorUsecase } from '../usecases/doctor/GetDoctorUsecase';
import { UpdateDoctorUsecase } from '../usecases/doctor/UpdateDoctorUsecase';
import { DeleteDoctorUsecase } from '../usecases/doctor/DeleteDoctorUsecase';

// Patient
import { PatientRepository } from '../repository/PatientRepository';
import { PatientController } from '../Controllers/PatientController';
import { CreatePatientUsecase } from '../usecases/Patient/CreatePatientUsecase';
import { UpdatePatientUsecase } from '../usecases/Patient/UpdatePatientUsecase';
import { GetPatientUsecase } from '../usecases/Patient/GetPatientUsecase';
import { DeletePatientUsecase } from '../usecases/Patient/DeletepatientUsecase';
import { PatientRoutes } from './Patient.Routes';

// Appointment
import { AppointmentRepository } from '../repository/AppointmentRepository';
import { AppointmentController } from '../Controllers/AppointmentControllers';
import { CreateAppointmentUsecase } from '../usecases/Appointment/CreateAppointmentUsecase';
import { GetAppointmentUsecase } from '../usecases/Appointment/getAppointmentUsecase';
import { DeleteAppointmentUsecase } from '../usecases/Appointment/DeleteAppointmentUsecase';
import { UpdateAppointmentUsecase } from '../usecases/Appointment/UpdateAppointmentUsecase';
import { AppointmentRoutes } from './Appointment.Routes';
import { GetClinicPatientUsecase } from '../usecases/Patient/GetClinicpatientUsecase';
import { GetClinicDoctorUsecase } from '../usecases/doctor/GetClinicDoctorUsecase';
import { GetPatientAppointmentsUsecase } from '../usecases/Appointment/GetPatientAppointmentUsecase';
import { GetDoctorAppointmentsUsecase } from '../usecases/Appointment/GetDoctorAppointmentUsecase';

// Medical record
import { MedicalRecordRepository } from '../repository/MedicalRecordRepository';
import { MedicalController } from '../Controllers/MedicalController';
import { CreateMedialUsecase } from '../usecases/MedicalRecord/CreateMedicalUsecase';
import { UpdateMedicalUsecase } from '../usecases/MedicalRecord/UpdateMedicalUsecase';
import { DeleteMedicalUsecase } from '../usecases/MedicalRecord/DeleteMedicalUsecase';
import { GetMedicalUsecase } from '../usecases/MedicalRecord/getMedicalUsecase';
import { GetPatientMedicalUsecase } from '../usecases/MedicalRecord/GetPatientMedicalUsecase';
import { MedicalRoutes } from './Medical.Routes';

// Tooth record
import { ToothRecordRepository } from '../repository/ToothRecordReposritory';
import { ToothRecordController } from '../Controllers/ToothRecordController';
import { UpsetToothRecordUsecase } from '../usecases/ToothRecord/UpsetToothRecordUsecase';
import { GetPatientTeethUsecase } from '../usecases/ToothRecord/GetPatientTeethUsecase';
import { ToothRecordRoutes } from './ToothRecord.Routes';

// Treatment Plan
import { TreatmentPlanRepository } from '../repository/TreatmentPlanRepository';
import { TreatmentPlanController } from '../Controllers/TreatmentPlanController';
import { CreateTreatmentPlanUsecase } from '../usecases/TreatmentPlan/CreateTreatmentPlanUsecase';
import { UpdateTreatmentPlanUsecase } from '../usecases/TreatmentPlan/UpdateTreatmentPlanUsecase';
import { GetTreatmentPlanUsecase } from '../usecases/TreatmentPlan/GetTreatmentPlanUsecase';
import { DeleteTreatmentPlanUsecase } from '../usecases/TreatmentPlan/DeleteTreatmentPlanUsecase';
import { TreatmentPlanRoutes } from './TreatmentPlan.Routes';
import { GetPatientTreatmentsUsecase } from '../usecases/TreatmentPlan/GetPatientTreatmentUsecase';


// Treatment Stages
import { TreatmentStageRepository } from '../repository/TreatmentStageRepository';
import { TreatmentStageController } from '../Controllers/TreatmentStageController';
import { CreateTreatmentStageUsecase } from '../usecases/TreatmentStage/CreateTreatmentStageUsecase';
import { UpdateTreatmentStageUsecase } from '../usecases/TreatmentStage/UpdateTreatmentStageUsecase';
import { CompleteTreatmentStageUsecase } from '../usecases/TreatmentStage/CompleteTreatmentStageUsecase';
import { GetTreatmentStageUsecase } from '../usecases/TreatmentStage/GetTreatmentStageUsecase';
import { GetPlanStagesUsecase } from '../usecases/TreatmentStage/GetPlansStagesUsecase';
import { DeleteTreatmentStageUsecase } from '../usecases/TreatmentStage/DeleteTreatmentStageUsecase';
import { TreatmentStageRoutes } from './TreatmentStage.Routes';

// Invoice & Payment
import { InvoiceRepository } from '../repository/InvoiceRepository';
import { PaymentRepository } from '../repository/PaymentRepository';
import { InvoiceController } from '../Controllers/InvoiceControllers';
import { PaymentController } from '../Controllers/PaymentController';
import { CreateInvoiceUsecase } from '../usecases/Invoice/CreateInvoiceUsecase';
import { GetInvoiceUsecase } from '../usecases/Invoice/GetInvoiceUsecase';
import { GetPatientInvoicesUsecase } from '../usecases/Invoice/GetPatientInvoicesUsecase';
import { UpdateInvoiceUsecase } from '../usecases/Invoice/UpdateInvoiceUsecase';
import { VoidInvoiceUsecase } from '../usecases/Invoice/VoidInvoiceUsecase';
import { RecordPaymentUsecase } from '../usecases/Payment/RecordPaymentUsecase';
import { GetInvoicePaymentsUsecase } from '../usecases/Payment/GetInvoicePaymentsUsecase';
import { InvoiceRoutes } from './Invoice.Routes';

// Plans
import { PlanRepository } from '../repository/PlanRepository';
import { PlanController } from '../Controllers/PlanController';
import { GetPlansUsecase } from '../usecases/Plan/GetPlansUsecase';
import { PlanRoutes } from './Plan.Routes';

// Auth
import config from '../config';
import { TokenService } from '../services/TokenService';
import { AccountRepository } from '../repository/AccountRepository';
import { MembershipRepository } from '../repository/MembershipRepository';
import { RefreshTokenRepository } from '../repository/RefreshTokenRepository';
import { SessionIssuer } from '../usecases/Auth/SessionIssuer';
import { SignupUsecase } from '../usecases/Auth/SignupUsecase';
import { LoginUsecase } from '../usecases/Auth/LoginUsecase';
import { RefreshUsecase } from '../usecases/Auth/RefreshUsecase';
import { LogoutUsecase } from '../usecases/Auth/LogoutUsecase';
import { GetMeUsecase } from '../usecases/Auth/GetMeUsecase';
import { SubscriptionRepository } from '../repository/SubscriptionRepository';
import { authenticate } from '../middleware/authenticate';
import { requireActiveSubscription } from '../middleware/requireActiveSubscription';
import { AuthController } from '../Controllers/AuthController';
import { AuthRoutes } from './Auth.Routes';


const routes = Router();

// ---- Clinic wiring ----
const clinicRepository = new ClinicRepository(prisma);
const clinicController = new ClinicControllers(
    new GetClinicUsecase(clinicRepository),
    new DeleteClinicUsecase(clinicRepository),
    new UpdateClinicUsecase(clinicRepository),
    new CreateClinicUsecase(clinicRepository),
);

const membershipRepository = new MembershipRepository(prisma);
const subscriptionRepository = new SubscriptionRepository(prisma);

// ---- User wiring ----
const userRepository = new UserRepository(prisma);
const userController = new UserController(
    new GetUserUsecase(userRepository),
    new DeleteUserUsecase(userRepository),
    new UpdateUserUsecase(userRepository),
    new CreateUserUsecase(userRepository),
);

// ---- Doctor wiring ----
const doctorRepository = new DoctorRepository(prisma);
const doctorController = new DoctorController(
    new CreateDoctorUsecase(doctorRepository, clinicRepository, userRepository, membershipRepository),
    new UpdateDoctorUsecase(doctorRepository),
    new getDoctorUsecase(doctorRepository),
    new DeleteDoctorUsecase(doctorRepository),
    new GetClinicDoctorUsecase(doctorRepository, clinicRepository)

)

// ---- Patient wiring ----
const patientRepository = new PatientRepository(prisma);
const patientController = new PatientController(
    new CreatePatientUsecase(patientRepository, clinicRepository),
    new UpdatePatientUsecase(patientRepository),
    new GetPatientUsecase(patientRepository),
    new DeletePatientUsecase(patientRepository),
    new GetClinicPatientUsecase(patientRepository, clinicRepository)
)

// ---- Appointment wiring ----
const appointmentRepository = new AppointmentRepository(prisma);
const appointmentController = new AppointmentController(
    new CreateAppointmentUsecase(appointmentRepository, patientRepository, doctorRepository),
    new UpdateAppointmentUsecase(appointmentRepository, doctorRepository),
    new GetAppointmentUsecase(appointmentRepository),
    new DeleteAppointmentUsecase(appointmentRepository),
    new GetDoctorAppointmentsUsecase(appointmentRepository, doctorRepository),
    new GetPatientAppointmentsUsecase(appointmentRepository, patientRepository)
)

// ---- Medical Record wiring ----

const medicalRecordRepository = new MedicalRecordRepository(prisma)
const medicalRecordController = new MedicalController(
    new CreateMedialUsecase(medicalRecordRepository, patientRepository),
    new UpdateMedicalUsecase(medicalRecordRepository),
    new DeleteMedicalUsecase(medicalRecordRepository),
    new GetMedicalUsecase(medicalRecordRepository),
    new GetPatientMedicalUsecase(medicalRecordRepository)
)

// ---- Tooth Record ----
const toothRecordRepository = new ToothRecordRepository(prisma);
const toothRecordController = new ToothRecordController(
    new UpsetToothRecordUsecase(toothRecordRepository, patientRepository),
    new GetPatientTeethUsecase(toothRecordRepository, patientRepository)
)

// ---- Treatment Plan ----
const treatmentPlanRepository = new TreatmentPlanRepository(prisma);
const treatmentPlanController = new TreatmentPlanController(
    new CreateTreatmentPlanUsecase(
        treatmentPlanRepository,
        patientRepository,
        doctorRepository
    ),
    new UpdateTreatmentPlanUsecase(treatmentPlanRepository),
    new GetTreatmentPlanUsecase(treatmentPlanRepository),
    new DeleteTreatmentPlanUsecase(treatmentPlanRepository),
    new GetPatientTreatmentsUsecase(treatmentPlanRepository, patientRepository)
)

// ---- Treatment Stages ----
const treatmentStageRepository = new TreatmentStageRepository(prisma)
const treatmentStageController = new TreatmentStageController(
    new CreateTreatmentStageUsecase(
        treatmentStageRepository,
        treatmentPlanRepository
    ),
    new UpdateTreatmentStageUsecase(treatmentStageRepository),
    new CompleteTreatmentStageUsecase(treatmentStageRepository),
    new GetTreatmentStageUsecase(treatmentStageRepository),
    new GetPlanStagesUsecase(treatmentStageRepository, treatmentPlanRepository),
    new DeleteTreatmentStageUsecase(treatmentStageRepository)
)




// ---- Invoice & Payment ----
const invoiceRepository = new InvoiceRepository(prisma);
const paymentRepository = new PaymentRepository(prisma);
const invoiceController = new InvoiceController(
    new GetInvoiceUsecase(invoiceRepository),
    new CreateInvoiceUsecase(invoiceRepository, patientRepository, treatmentPlanRepository),
    new UpdateInvoiceUsecase(invoiceRepository),
    new VoidInvoiceUsecase(invoiceRepository),
    new GetPatientInvoicesUsecase(invoiceRepository, patientRepository)
)
const paymentController = new PaymentController(
    new RecordPaymentUsecase(paymentRepository, invoiceRepository),
    new GetInvoicePaymentsUsecase(paymentRepository, invoiceRepository)
)

// ---- Plans ----
const planRepository = new PlanRepository(prisma);
const planController = new PlanController(new GetPlansUsecase(planRepository));

// ---- Auth ----
const tokenService = new TokenService(config.jwtSecret);
const refreshTokenRepository = new RefreshTokenRepository(prisma);
const sessionIssuer = new SessionIssuer(tokenService, refreshTokenRepository);

const authController = new AuthController(
    new SignupUsecase(userRepository, planRepository, new AccountRepository(prisma), sessionIssuer),
    new LoginUsecase(userRepository, membershipRepository, sessionIssuer),
    new RefreshUsecase(tokenService, refreshTokenRepository),
    new LogoutUsecase(refreshTokenRepository),
    new GetMeUsecase(userRepository, membershipRepository, subscriptionRepository),
);
const authenticateRequest = authenticate(tokenService, membershipRepository);
// Business routes: logged-in member of the clinic (authenticate) with a live subscription
// for writes (reads always pass, see requireActiveSubscription).
const protect = [authenticateRequest, requireActiveSubscription(subscriptionRepository)];

routes.use('/clinics', ...protect, ClinicRoutes(clinicController));
routes.use('/users', authenticateRequest, UserRoutes(userController)); // own account: no subscription gate
routes.use('/doctors', ...protect, DoctorRoutes(doctorController));
// patient routes and the nested /patients/:id/teeth routes share ONE protect (auth runs once)
routes.use('/patients', ...protect, PatientRoutes(patientController), ToothRecordRoutes(toothRecordController));
routes.use('/appointments', ...protect, AppointmentRoutes(appointmentController));
routes.use('/medical-records', ...protect, MedicalRoutes(medicalRecordController));
routes.use('/treatment-plans', ...protect, TreatmentPlanRoutes(treatmentPlanController));
routes.use('/treatment-stages', ...protect, TreatmentStageRoutes(treatmentStageController));
routes.use('/invoices', ...protect, InvoiceRoutes(invoiceController, paymentController));

routes.use('/plans', PlanRoutes(planController));
routes.use('/auth', AuthRoutes(authController, authenticateRequest));

export default routes;
