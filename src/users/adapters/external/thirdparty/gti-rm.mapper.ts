import { Injectable } from '@nestjs/common';
import { RmImageRecord } from 'src/users/domain/models/user.model';
import { GtiRmUploadImageRes } from './gti-rm.res';
import { CustomerRmAssignmentRecord } from 'src/users/domain/models/customer.user.model';
import { RmClientsDto, RmAssignmentsDto } from './gti-rm.repository';

@Injectable()
export class GtiRmMapper {
  uploadImageResponseToRecord(data: GtiRmUploadImageRes): RmImageRecord {
    return new RmImageRecord(
      data.results.uploadBackgroundImageSuccessfully,
      data.results.uploadHomecardImageSuccessfully,
    );
  }

  mapToRmAssignmentsDto(
    records: CustomerRmAssignmentRecord[],
  ): RmAssignmentsDto {
    const rmClients = this.mapToRmClientsDto(records);
    return { rm_assignments: rmClients };
  }

  mapToRmClientsDto(records: CustomerRmAssignmentRecord[]): RmClientsDto[] {
    const groupByRmId = new Map<string, number[]>();

    records.forEach(record => {
      if (!groupByRmId.has(record.rmId)) {
        groupByRmId.set(record.rmId, []);
      }
      groupByRmId.get(record.rmId)!.push(record.customerId);
    });

    return Array.from(groupByRmId, ([rm_id, client_ids]) => ({
      rm_id,
      client_ids,
    }));
  }
}
