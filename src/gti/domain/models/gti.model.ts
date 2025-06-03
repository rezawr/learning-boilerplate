class GtiAuthTokenRecord {
  constructor(
    public tokenType: string,
    public expiresIn: number,
    public accessToken: string,
  ) {}
}

export { GtiAuthTokenRecord };
