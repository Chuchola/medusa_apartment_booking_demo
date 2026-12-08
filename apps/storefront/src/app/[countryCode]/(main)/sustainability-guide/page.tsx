import { Metadata } from "next"

import { POLICY_DOCS } from "@modules/policies/docs"
import PolicyDocPage from "@modules/policies/templates/policy-doc"

export const dynamic = "force-static"

const doc = POLICY_DOCS.sustainability

export const metadata: Metadata = {
  title: doc.title,
  description: doc.intro,
}

export default function SustainabilityGuidePage() {
  return <PolicyDocPage docKey="sustainability" />
}
