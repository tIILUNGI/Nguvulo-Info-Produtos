-- CreateEnum
CREATE TYPE "DeliveryType" AS ENUM ('DIGITAL', 'PHYSICAL_DELIVERY');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "deliveryType" "DeliveryType" NOT NULL DEFAULT 'DIGITAL',
ADD COLUMN     "deliveryName" TEXT,
ADD COLUMN     "deliveryPhone" TEXT,
ADD COLUMN     "deliveryProvince" TEXT,
ADD COLUMN     "deliveryCity" TEXT,
ADD COLUMN     "deliveryAddress1" TEXT,
ADD COLUMN     "deliveryAddress2" TEXT;