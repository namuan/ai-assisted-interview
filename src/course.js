export const steps = [
  {
    name: 'Read the ticket',
    title: 'Read the ticket like an engineer',
    minutes: 3,
    task: 'Restate the requirements in your own words before asking AI to check your understanding.',
    prompt: `Read the ticket in README.md. Do not write code.
Restate the requirements as a numbered list of acceptance criteria.
Then list anything ambiguous or underspecified.`,
    good: 'The list matches the ticket and flags at least one ambiguity, like the shape of the 409 response body.',
    trap: 'AI may add rate limiting, audit tables, or new dependencies. Reject anything outside the ticket.',
    question: 'What are the three workstreams, and which classes does each one touch?',
    hint: 'List your acceptance criteria by workstream. You’ll use this answer in Step 2.',
    placeholder: '1. Cancellation — …'
  },
  {
    name: 'Map the code',
    title: 'Map the code',
    minutes: 7,
    task: 'Open the starter repo in Cursor. Run mvn test, then trace the existing createOrder flow before changing anything.',
    prompt: `Trace the call chain from POST /api/orders down to the repository.
List every class involved, the DTOs used for request and response,
and any @ControllerAdvice handlers. Do not write code.`,
    good: 'OrderController accepts CreateOrderRequest and calls OrderService, which saves via OrderRepository. The controller returns Order. GlobalExceptionHandler maps missing orders to 404.',
    trap: 'OrderResponse exists, but the controller doesn’t use it yet. Open every file the AI names and check what actually crosses the API boundary.',
    question: 'Which service method should the new cancel endpoint call, and where is a 404 triggered today?',
    hint: 'Include your class-by-class dependency map and the existing exception path.',
    placeholder: 'POST /api/orders → …'
  },
  {
    name: 'Plan the change',
    title: 'Plan the change',
    minutes: 5,
    task: 'Ask for a plan, not a patch. Review the proposed files and signatures against your acceptance criteria before approving an edit.',
    prompt: `Given these acceptance criteria:
[Step 0 acceptance criteria]

List the files you will modify and the method signatures you will
add or change. Mark each as new or modified. Cover cancellation,
order creation and rollback. Leave the test plan separate.
Do NOT write code until I approve this plan.`,
    good: 'A plan with four to six production files, precise signatures, a validation change, and an explicit handler for conflicts. No method bodies yet.',
    trap: 'A new service or a rewrite of OrderService is unnecessary. Ask for the smallest change that satisfies each criterion.',
    question: 'Which file did the first plan overlook, and why does it matter?',
    hint: 'If nothing was missed, explain one file you verified. Include your approved plan: at most six production files and their signatures.',
    placeholder: 'I checked …\nApproved plan: …'
  },
  {
    name: 'Implement the feature',
    title: 'Implement the feature with constraints',
    minutes: 15,
    task: 'Approve only the cancellation and creation edits for now. Run the prompt in Cursor, then compare the diff with the plan.',
    prompt: `Implement POST /api/orders/{id}/cancel per the approved plan.
Cancel only PENDING orders and return 200 with status CANCELLED.
Keep this operation separate from updateStatusAndLog.
Update POST /api/orders to return OrderResponse and reject missing
or empty items with 400 using Jakarta validation.

Constraints:
- Constructor injection only — no @Autowired on fields.
- @Transactional on the public service method, not the controller.
- Controller returns ResponseEntity<OrderResponse>, never Order.
- Throw OrderNotFoundException for 404; use a dedicated exception
  for 409 handled in GlobalExceptionHandler with a message.

Edit only approved files. Leave the rollback bug for the next step.
After editing, list every file you changed and the reason.`,
    good: 'The public cancel method owns the transaction. Both endpoints use OrderResponse.from. The request has a nonempty items constraint, and the controller triggers validation.',
    trap: 'Check for field injection, private transaction annotations on new methods, or generic exceptions that turn a conflict into a 500. The existing rollback test should still fail.',
    question: 'Where is @Transactional on the new cancellation path?',
    hint: 'Paste the annotation and method signature, confirm its visibility, and summarize the files in your diff.',
    placeholder: '@Transactional\n…'
  },
  {
    name: 'Find the root cause',
    title: 'Find the root cause before fixing',
    minutes: 10,
    task: 'Run mvn -Dtest=OrderServiceTest test. Attach the test output in Cursor and ask for the mechanism first. Once you agree, apply the fix and rerun the test.',
    prompt: `OrderServiceTest.rollbackOnLogFailure fails. Read the test and
its failure output in the terminal.

Identify the root cause. Is it a missing transaction boundary,
a proxy self-invocation issue, a rollback rule problem, or
a dependency injection issue? Explain the mechanism before
proposing any fix. Do not edit files yet.`,
    good: 'Spring’s proxy cannot intercept a private self-call. Put @Transactional on the public updateStatusAndLog entry point, remove it from the helper, and let the unchecked failure propagate.',
    trap: 'Catching the exception can commit a partial write. Moving the log write without adding a transaction still leaves two independent commits. Preserve the simulated failure.',
    question: 'Why does Spring ignore @Transactional on this private method?',
    hint: 'Explain the proxy mechanism in one sentence and note the result of your rerun.',
    placeholder: 'The call …'
  },
  {
    name: 'Write the tests',
    title: 'Write the tests',
    minutes: 10,
    task: 'Specify the cases yourself. Review the generated assertions, run mvn test, and check off each case only after it passes.',
    prompt: `Cover these five cases using existing test dependencies only:
1. Cancel PENDING → 200, CANCELLED DTO and persisted status.
2. Cancel a non-PENDING order → 409 with message, no state change.
3. Cancel an unknown id → 404 with the existing “Order not found”
   message from GlobalExceptionHandler.
4. Create with empty items → 400.
5. Logging fails → original order status persists after rollback.

Use MockMvc in OrderControllerIT for the HTTP cases. Keep the
real database and existing OrderServiceTest for rollback. Do not
wrap that test in a transaction. Strengthen the existing create
success test to check the DTO shape. Run mvn test.`,
    good: 'The HTTP tests assert status and body where applicable. A fresh repository read verifies rollback. Maven runs both the IT and Test classes with no failures.',
    trap: 'A missing endpoint also returns 404. Check the error message to prove your handler ran. Don’t mock the repository or wrap the rollback test in a transaction.',
    question: 'How did you verify the database state after the log failure?',
    hint: 'Include the Maven test summary and the assertion that proves rollback.',
    placeholder: 'Tests run: …'
  },
  {
    name: 'Audit the diff',
    title: 'Audit the diff',
    minutes: 5,
    task: 'Review every change against the ticket. Make your own assessment before comparing it with the AI review. Fix any gaps, rerun the tests, and repeat the audit.',
    prompt: `Review the changed files against ORD-142. Do not edit anything.
Check constructor injection, transaction boundaries, response DTOs,
the 409 error body, and new dependencies. Cite the file and method
for each finding. Flag changes outside the approved plan.`,
    good: 'Every answer is backed by the actual diff or a passing test. The change is small enough to explain file by file.',
    trap: '“Looks good” isn’t evidence. Check the controller return types, service entry points, error mapping, and pom.xml yourself.',
    question: 'Does the implementation pass every check?',
    hint: 'Answer honestly. A “No” means you have a change to make before submission.'
  },
  {
    name: 'Decision log',
    title: 'Write your decision log',
    minutes: 5,
    task: 'Use your Cursor history and diff to reconstruct your decisions. Record three suggestions you rejected and why, then explain what you verified and what misled you.',
    prompt: `Find suggestions in this conversation that I questioned, corrected,
or rejected. Point me to the original suggestion and the relevant
file or test. Do not invent examples or write my decision log.`,
    good: 'Each rejection names a concrete suggestion and explains its consequence. Your verification cites a file, test, or observed response.',
    trap: 'Don’t invent mistakes to fill the log. If you need more examples, ask for alternative solutions and evaluate them against the ticket.',
    question: 'Which AI suggestions did you reject and why?',
    hint: 'Three distinct decisions with reasons are required. These will be included in your submission.'
  }
]

export const cases = [
  'Pending order → 200 and persisted CANCELLED status',
  'Non-pending order → 409 with an error message',
  'Unknown order → 404',
  'Create with no items → 400',
  'Log failure → original status preserved'
]

export const audit = [
  'Are dependencies injected through constructors only?',
  'Do public service methods own the cancellation and rollback transactions?',
  'Do both endpoints return OrderResponse instead of the Order entity?',
  'Does the 409 handler return a useful error message?',
  'Is the change free of new dependencies and unrelated edits?'
]

export const reflection = [
  'Which AI output did you verify before accepting it?',
  'Where did the first answer mislead you?'
]

export const duration = steps.reduce((sum, step) => sum + step.minutes, 0)
