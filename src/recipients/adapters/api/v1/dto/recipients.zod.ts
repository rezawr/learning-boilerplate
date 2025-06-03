import { advanceQueryReqSchema } from 'src/common/common.zod';
import { WHATSAPP_TEMPLATE_FILTERED_COLUMN } from 'src/customer-call-priority/domain/models/customer-call-priority.model';
import {
  CustomerRecipients,
  RECIPIENT_FILTERED_COLUMN,
} from 'src/recipients/domain/models/recipients.model';
import { number, z } from 'zod';

const createRecipientReqSchema = z.object({
  group_name: z.string(),
  customer_ids: z.array(number()),
});

const searchRecipientReqSchema = z.union([
  z.literal('group_name'),
  z.literal('-group_name'),
  z.literal('created_at'),
  z.literal('-created_at'),
]);

const CustomerCallPriorityReqSchema = z.union([
  z.literal('customer_id'),
  z.literal('-customer_id'),
  z.literal('user_name'),
  z.literal('-user_name'),
]);

const queryCustomerCallPriorityReqSchema = advanceQueryReqSchema(
  CustomerCallPriorityReqSchema,
  z.nativeEnum(WHATSAPP_TEMPLATE_FILTERED_COLUMN),
);

const queryRecipientReqSchema = advanceQueryReqSchema(
  searchRecipientReqSchema,
  z.nativeEnum(RECIPIENT_FILTERED_COLUMN),
);

function validateCustomerRecipient(data: any): CustomerRecipients[] {
  if (!data) throw new Error('No data found');

  const validData: CustomerRecipients[] = [];

  for (const datum of data) {
    try {
      datum.user_id = Number(datum.user_id);
      validData.push({
        customerId: datum.user_id,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(
          `CSV validation failed ${JSON.stringify(datum)}. Error: ${error}}`,
        );
      } else {
        throw error;
      }
    }
  }

  return validData;
}

export {
  createRecipientReqSchema,
  queryCustomerCallPriorityReqSchema,
  queryRecipientReqSchema,
  validateCustomerRecipient,
};
