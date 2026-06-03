-- Limpa dados de teste sem dono (dados de desenvolvimento)
DELETE FROM "PedidoIngresso";
DELETE FROM "PedidoLanche";
DELETE FROM "Pedido";
DELETE FROM "Ingresso";

-- AlterTable
ALTER TABLE "Ingresso" ADD COLUMN "usuarioId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN "usuarioId" INTEGER NOT NULL;

-- AddForeignKey
ALTER TABLE "Ingresso" ADD CONSTRAINT "Ingresso_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pedido" ADD CONSTRAINT "Pedido_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
