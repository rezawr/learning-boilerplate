import { LabelPrincipal } from './models/label.model';

interface ILabelRepository {
  search(
    limit?: number,
    skip?: number,
    filters?: any,
  ): Promise<LabelPrincipal[]>;
}
export { ILabelRepository };
