-- CreateIndex
CREATE INDEX "Schedule_user_id_idx" ON "Schedule"("user_id");

-- CreateIndex
CREATE INDEX "Schedule_day_of_week_role_idx" ON "Schedule"("day_of_week", "role");
