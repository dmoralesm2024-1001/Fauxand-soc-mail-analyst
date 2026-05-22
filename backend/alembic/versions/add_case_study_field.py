"""add case_study field

Revision ID: add_case_study_001
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers
revision = 'add_case_study_001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.add_column('email_analyses', sa.Column('case_study', postgresql.JSON(astext_type=sa.Text()), nullable=True))


def downgrade():
    op.drop_column('email_analyses', 'case_study')
