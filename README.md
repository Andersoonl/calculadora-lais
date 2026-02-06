# Calculadora de Medicina Fetal

Web app para cálculos de medicina fetal: idade gestacional, crescimento fetal, Doppler e classificação, com geração de relatório PDF.

## Funcionalidades

- **Datação**: Cálculo de idade gestacional por DUM (data da última menstruação)
- **Crescimento**: Estimativa de peso fetal (EFW) usando Hadlock IV e percentis
- **Doppler**: Análise de índices Doppler com CPR (Cerebroplacental Ratio)
- **Classificação**: Sistema Barcelona simplificado (4 estágios)
- **Relatório**: Geração de PDF com todos os dados do caso

## Tecnologias

### Backend
- Python 3.11+
- FastAPI
- Pydantic
- WeasyPrint (geração de PDF)
- Pytest

### Frontend
- Next.js 14
- TypeScript
- Tailwind CSS

## Pré-requisitos

- Docker e Docker Compose
- Ou:
  - Python 3.11+
  - Node.js 18+

## Instalação e Execução

### Com Docker (recomendado)

```bash
# Clonar o repositório
git clone <url-do-repositorio>
cd calculadora-lais

# Subir os serviços
docker-compose up --build

# Acessar
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Documentação API: http://localhost:8000/docs
```

### Sem Docker

#### Backend

```bash
cd backend

# Criar ambiente virtual
python -m venv venv
source venv/bin/activate  # Linux/Mac
# ou: venv\Scripts\activate  # Windows

# Instalar dependências
pip install -r requirements.txt

# Rodar servidor
uvicorn app.main:app --reload --port 8000
```

#### Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev
```

## Testes

### Backend

```bash
cd backend
pytest -v
```

### Frontend

```bash
cd frontend
npm test
```

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/api/v1/dating/calc` | Calcular idade gestacional |
| POST | `/api/v1/growth/calc` | Calcular EFW e percentil |
| POST | `/api/v1/doppler/calc` | Calcular índices Doppler |
| POST | `/api/v1/classification/calc` | Classificar estágio |
| POST | `/api/v1/report/pdf` | Gerar relatório PDF |
| GET | `/health` | Health check |

## Fórmulas Implementadas

### Hadlock IV (EFW)
```
log10(EFW) = 1.3596 + 0.0064(HC) + 0.0424(AC) + 0.174(FL) + 0.00061(BPD)(AC) - 0.00386(AC)(FL)
```
- Unidades: HC, AC, FL, BPD em cm
- Saída: EFW em gramas

### CPR (Cerebroplacental Ratio)
```
CPR = MCA_PI / UA_PI
```

## Classificação Barcelona (Simplificado)

| Estágio | Critérios |
|---------|-----------|
| I | UA PI > p95 |
| II | UA PI > p95 + (EDV ausente OU DV PI > p95) |
| III | UA EDV reverso OU onda-A DV ausente |
| IV | CTG anormal |

## Aviso Legal

Esta ferramenta é para fins educacionais e de apoio à decisão clínica. Não substitui o julgamento médico profissional. Sempre confirme os cálculos e consulte as diretrizes clínicas apropriadas.

## Licença

MIT
