-- CreateTable
CREATE TABLE `Product` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `category` VARCHAR(191) NOT NULL,
    `price` DOUBLE NOT NULL,
    `discountPercentage` DOUBLE NULL,
    `rating` DOUBLE NULL,
    `stock` INTEGER NOT NULL,
    `brand` VARCHAR(191) NULL,
    `sku` VARCHAR(191) NOT NULL,
    `warrantyInformation` VARCHAR(191) NULL,
    `shippingInformation` VARCHAR(191) NULL,
    `availabilityStatus` VARCHAR(191) NOT NULL,
    `returnPolicy` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Product_sku_key`(`sku`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
