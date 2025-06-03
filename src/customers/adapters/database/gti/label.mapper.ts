import { Injectable } from '@nestjs/common';
import { LabelEntity } from '../entities/gti/label.entity';
import {
  LabelRecord,
  LabelPrincipal,
  Label,
} from 'src/customers/domain/models/label.model';

@Injectable()
class LabelDataMapper {
  toRecord(data: LabelEntity): LabelRecord {
    return new LabelRecord(
      data.code || '',
      data.name || '',
      data.description || '',
    );
  }

  toPrincipal(data: LabelEntity): LabelPrincipal {
    const props = this.toRecord(data);
    return new LabelPrincipal(data.id, props);
  }

  toDomain(data: LabelEntity): Label {
    const principal = this.toPrincipal(data);
    return new Label(principal);
  }
}

export { LabelDataMapper };
