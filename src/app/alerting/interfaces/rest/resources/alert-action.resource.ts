export interface AlertActionResource {
  readonly id: string;
  readonly alertId: string;
  readonly secondsSinceEmitted: number;
  readonly recordedAt: string;
}
