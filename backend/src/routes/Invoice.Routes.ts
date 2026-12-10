import { Router } from "express";
import { InvoiceController } from "../Controllers/InvoiceControllers";
import { PaymentController } from "../Controllers/PaymentController";
import { asyncHandler } from "../middleware/asyncHandler";
import { authorize } from "../middleware/authorize";
import { FRONT_DESK } from "../middleware/roles";

export const InvoiceRoutes = (
    invoiceController: InvoiceController,
    paymentController: PaymentController
): Router => {
    const route = Router();

    route.post('/', authorize(...FRONT_DESK), asyncHandler(invoiceController.createInvoice));
    route.get('/patient/:patientId', asyncHandler(invoiceController.getPatientInvoices));
    route.get('/:id', asyncHandler(invoiceController.getInvoice));
    route.patch('/:id', authorize(...FRONT_DESK), asyncHandler(invoiceController.updateInvoice));
    route.post('/:id/void', authorize(...FRONT_DESK), asyncHandler(invoiceController.voidInvoice));
    route.post('/:id/payments', authorize(...FRONT_DESK), asyncHandler(paymentController.recordPayment));
    route.get('/:id/payments', asyncHandler(paymentController.getInvoicePayments));

    return route;
};
