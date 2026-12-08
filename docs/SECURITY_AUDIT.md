# Security Audit Checkpoints

## Authentication & Authorization
- [ ] JWT token expiration configured properly
- [ ] Refresh token rotation implemented
- [ ] Password hashing uses argon2id
- [ ] User isolation enforced at DB layer
- [ ] Role-based access control reviewed

## API Security
- [ ] All endpoints require authentication
- [ ] Rate limiting implemented
- [ ] Input validation on all POST/PUT endpoints
- [ ] CORS configured appropriately
- [ ] API keys not logged

## Data Protection
- [ ] Sensitive data encrypted at rest
- [ ] HTTPS enforced
- [ ] Secrets managed via environment/Windows Credential Manager
- [ ] No secrets in code or logs

## Agent Execution
- [ ] High-risk operations require approval
- [ ] File deletion audited
- [ ] System modifications logged
- [ ] Network access controlled
- [ ] Filesystem access scoped to user directories

## Dependencies
- [ ] All dependencies up to date
- [ ] No known vulnerabilities in package-lock.json
- [ ] Python requirements audited

## Deployment
- [ ] Production environment variables secured
- [ ] Database migrations tested
- [ ] Backup strategy defined