#!/bin/bash
set -e
echo "🔄 Sincronizando alterações..."
git add .
git commit -m "feat: reformulacao para controle da moto - financiamento 48x, amortizacoes e consumo de gasolina"
git push origin main
echo "✅ Sincronizado com sucesso!"
