# Import all the models, so that Base has them before being
# imported by Alembic
from app.db.session import Base  # noqa
from app.models.tenant import Tenant  # noqa
from app.models.user import User  # noqa
from app.models.employee import Employee  # noqa
from app.models.department import Department  # noqa
from app.models.attendance import Attendance  # noqa
from app.models.leave import LeaveRequest  # noqa
from app.models.payroll import PayrollRecord  # noqa
from app.models.recruitment import JobPosting, Candidate, Application, Interview  # noqa
