interface RefreshTokenProps {
        id: string;
        userId: string;
        familyId: string;
        tokenHash: string;
        expiresAt: Date;
        revokedAt?: Date | null;
        createdAt?: Date;
}

export class RefreshToken {
    private constructor(
        private readonly id: string,
        private readonly userId: string,
        private readonly familyId: string,
        private readonly tokenHash: string,
        private readonly expiresAt: Date,
        private readonly revokedAt: Date | null,
        private readonly createdAt: Date,
    ) {}

    static create(props: RefreshTokenProps ): RefreshToken {
        return new RefreshToken(
            props.id, props.userId, props.familyId, props.tokenHash,
            props.expiresAt, props.revokedAt ?? null, props.createdAt ?? new Date(),
        );
    }

    getId(): string { return this.id; }
    getUserId(): string { return this.userId; }
    getFamilyId(): string { return this.familyId; }
    getTokenHash(): string { return this.tokenHash; }
    getExpiresAt(): Date { return this.expiresAt; }
    getRevokedAt(): Date | null { return this.revokedAt; }
    getCreatedAt(): Date { return this.createdAt; }
    isActive(now: Date): boolean { return this.revokedAt === null && this.expiresAt > now; }
}
