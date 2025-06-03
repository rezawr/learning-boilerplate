class PaginatedRes<T> {
  page_number!: number;
  page_size!: number;
  total_pages!: number;
  total_records!: number;
  data!: T[];
}

export { PaginatedRes };
