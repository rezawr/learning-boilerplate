class Label {
  constructor(principal: LabelPrincipal) {
    this.principal = principal;
  }
  principal: LabelPrincipal;
}

class LabelRecord {
  constructor(
    public code: string,
    public name: string,
    public description: string,
  ) {}
}

class LabelPrincipal {
  id: number;
  props: LabelRecord;

  constructor(id: number, props: LabelRecord) {
    this.id = id;
    this.props = props;
  }
}

export { Label, LabelRecord, LabelPrincipal };
