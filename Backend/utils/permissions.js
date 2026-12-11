// Admins can manage every job. Company accounts can only manage jobs that
// belong to their own company (and the applications submitted to those jobs).
// `job.company` may be an ObjectId or a populated document, so handle both.
export const canManageJob = (user, job) => {
  if (!user || !job) return false;
  if (user.role === "admin") return true;
  if (user.role === "company" && user.company && job.company) {
    const jobCompanyId = (job.company._id || job.company).toString();
    return jobCompanyId === user.company.toString();
  }
  return false;
};
