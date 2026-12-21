import { Container } from '../../components/layout/Container'
import { ButtonLink } from '../../components/ui/Button'

export function NotFoundPage() {
  return (
    <Container className="py-24 text-center">
      <p className="eyebrow mb-4">404</p>
      <h1 className="display-lg">This page has moved on.</h1>
      <p className="mx-auto mt-4 max-w-sm text-[14px] text-muted">
        The link may be old, or the piece may have been retired from the collection.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink to="/shop">Browse the collection</ButtonLink>
        <ButtonLink to="/" variant="outline">
          Back home
        </ButtonLink>
      </div>
    </Container>
  )
}
