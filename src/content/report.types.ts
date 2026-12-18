export interface ReportContent {
  title: string
  period: string
  print: string
  generated: string
  invalid: { title: string; body: string }
}

export interface ReportLinkContent {
  title: string
  description: string
  create: string
  creating: string
  url: string
  expires: string
  copy: string
  copyLabel: string
  copied: string
  open: string
  revoke: string
  revokeWarning: string
  confirmRevoke: string
  cancel: string
  revoked: string
  error: string
}

export interface SendReportContent {
  title: string
  description: string
  to: string
  submit: string
  sending: string
  sent: string
  simulated: string
  error: string
}
