export declare class CreatePlanDto {
    name: string;
    description?: string;
    price: number;
    durationDays: number;
    features?: string[];
    maxClassesPerMonth?: number;
    unlimitedClasses?: boolean;
    stripePriceId?: string;
    imageUrl?: string;
}
