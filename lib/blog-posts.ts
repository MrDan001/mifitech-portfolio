export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  intro: string;
  sections: Array<{ heading: string; paragraphs: string[]; bullets?: string[] }>;
  related: Array<{ label: string; href: string; description: string }>;
};

export const blogPosts: BlogPost[] = [
  {
    slug: 'what-your-business-website-needs-to-win-customers',
    title: 'What your business website needs to turn visitors into customers',
    description: 'A practical checklist for Nigerian businesses planning a website that builds trust, answers customer questions and makes enquiries easier.',
    category: 'Website strategy',
    publishedAt: '2026-11-16',
    updatedAt: '2026-11-16',
    readTime: '6 min read',
    intro: 'A business website should do more than look attractive. It should help the right visitor understand what you offer, trust your business and take a clear next step. Here are the essentials to plan before you build.',
    sections: [
      { heading: 'Make your offer clear immediately', paragraphs: [
        'When someone lands on your homepage, they should quickly understand what your business does, who it serves and where it operates. Use a direct headline, a short explanation and a visible route to your main service or product.',
        'Avoid making visitors decode slogans or search through several pages to find out whether you can help them. Specific language is more useful than broad claims.'
      ]},
      { heading: 'Show visitors why they should trust you', paragraphs: [
        'Trust comes from useful evidence. Explain how your service works, show real examples of completed work where you have permission, identify the people or business behind the service and make your contact details easy to find.',
        'If you publish testimonials, use genuine feedback that the customer has approved. If you show project examples, describe your actual role and what was delivered.'
      ]},
      { heading: 'Design for the phone first', paragraphs: [
        'Many customers will visit from a mobile phone. Important information, navigation, forms and contact actions should work comfortably on a small screen. Text should be readable without zooming and buttons should be easy to tap.',
        'Check the complete enquiry journey on a real phone, including form validation and the confirmation message after submission.'
      ]},
      { heading: 'Give every important page a purpose', paragraphs: [
        'A useful website structure usually includes a homepage, an about page, individual service or product pages, answers to common questions and a contact page. Each page should answer a different customer question rather than repeating the same general description.',
        'For search visibility, give each important page its own descriptive title, helpful page content and a canonical URL. Link related pages together so visitors and search engines can discover them.'
      ]},
      { heading: 'Make the next step obvious', paragraphs: [
        'Decide what you want a visitor to do: request a quote, book a consultation, call, send a WhatsApp message or buy a product. Put the most useful action where it is easy to find and explain what happens after someone takes it.',
        'Keep enquiry forms focused. Ask for the details you need to respond, not every possible detail at the first contact.'
      ]},
      { heading: 'Plan for maintenance after launch', paragraphs: [
        'A website needs care after it goes live. Decide who will update its content, renew the domain, manage hosting, apply security updates, check backups and respond when something stops working.',
        'Keep ownership of your domain and essential accounts with your business, and make sure you know how to access them.'
      ]}
    ],
    related: [
      { label: 'Website design in Nigeria', href: '/website-design', description: 'Explore MifiTech website design and development services.' },
      { label: 'Website design cost in Nigeria', href: '/website-design-cost-nigeria', description: 'Understand the factors that affect a website project quote.' },
      { label: 'How to build a website in Nigeria', href: '/how-to-build-a-website-in-nigeria', description: 'Plan your domain, content, hosting and launch.' }
    ]
  },
  {
    slug: 'how-to-prepare-for-an-ecommerce-website-in-nigeria',
    title: 'How to prepare your business for an e-commerce website in Nigeria',
    description: 'Prepare your products, delivery process, payment options and order workflow before launching an online store in Nigeria.',
    category: 'E-commerce',
    publishedAt: '2026-11-16',
    updatedAt: '2026-11-16',
    readTime: '7 min read',
    intro: 'An online store is not just a catalogue placed on a website. It connects product information, customer decisions, payment, delivery and order support. Preparing these parts early makes the build clearer and the store easier to operate.',
    sections: [
      { heading: 'Organise your product information', paragraphs: [
        'Start with a clean product list. For each item, prepare its name, description, price, images, available options and stock status. Use consistent names and make important differences such as size, colour or model clear.',
        'Good product information helps customers make decisions and reduces avoidable questions after they place an order.'
      ]},
      { heading: 'Decide how orders will be fulfilled', paragraphs: [
        'Write down what happens after a customer checks out. Who confirms the order, prepares the item, arranges delivery and updates the customer? Decide how you will handle unavailable products, cancellations, returns and failed deliveries.',
        'Your website should reflect the process your business can actually support. Do not promise delivery timelines or service areas that you cannot reliably meet.'
      ]},
      { heading: 'Choose payment options carefully', paragraphs: [
        'List the payment methods you want to offer and confirm that your business can open and maintain the required provider accounts. Check supported currencies, settlement arrangements, transaction fees, verification requirements and refund processes directly with each provider.',
        'Payment-provider approval and account availability are separate from website development. Plan time for verification and testing before announcing that online payments are ready.'
      ]},
      { heading: 'Make delivery costs and policies understandable', paragraphs: [
        'Decide whether delivery is a flat fee, based on location, calculated by weight or confirmed after an enquiry. Explain the areas you serve, expected delivery windows and how customers can contact you about an order.',
        'Clear delivery information helps customers understand the full cost before they commit to buying.'
      ]},
      { heading: 'Plan the store administration', paragraphs: [
        'Someone needs to add products, update prices, monitor stock, process orders and answer customer questions. Decide which staff members need access and what each person should be allowed to change.',
        'Use individual accounts and role-based permissions where available. Limit access to sensitive settings and payment information to people who need it.'
      ]},
      { heading: 'Test the complete customer journey', paragraphs: [
        'Before launch, test the store on a phone and a computer. Check product variations, cart updates, checkout, payment success and failure, order notifications, delivery information and customer support links.',
        'Run test orders using the payment provider’s recommended test process. Confirm that the business receives the right order details and can complete the fulfilment steps.'
      ]}
    ],
    related: [
      { label: 'E-commerce website development', href: '/ecommerce-website-development', description: 'See how MifiTech approaches online store projects.' },
      { label: 'Business management software', href: '/business-management-software', description: 'Explore connected tools for sales, stock and everyday operations.' },
      { label: 'Discuss your online store', href: '/#contact', description: 'Tell MifiTech about your products and workflow.' }
    ]
  }
  ,
  {
    slug: 'when-your-business-needs-custom-software',
    title: 'When does a business need custom software instead of spreadsheets?',
    description: 'Learn the signs that spreadsheets and disconnected apps are holding a business back, what custom business software can solve, and how to plan a useful first version.',
    category: 'Business software',
    publishedAt: '2026-11-30',
    updatedAt: '2026-11-30',
    readTime: '8 min read',
    intro: 'Spreadsheets are useful tools, especially when a business is starting out. But as orders, stock, customers and staff activity increase, information can become scattered across files and messaging apps. The right time to consider custom software is when the way information is managed starts creating avoidable work, errors or blind spots.',
    sections: [
      { heading: 'Signs your current tools are no longer enough', paragraphs: [
        'A growing business may have several people updating separate spreadsheets, copying the same information into different systems or relying on one person to explain how a process works. This makes it difficult to know which record is current and who changed it.',
        'Other warning signs include repeated stock-count differences, missed follow-ups, slow reporting, unclear responsibility for tasks and difficulty reviewing activity across branches or teams. These are workflow problems, not simply a reason to buy more software.'
      ], bullets: [
        'The same customer, order or product information is entered more than once.',
        'Staff cannot easily see the latest status of an order, payment or stock movement.',
        'Owners spend too much time collecting updates before making routine decisions.',
        'Important processes depend on one person remembering undocumented steps.',
        'Access to sensitive records is difficult to control consistently.'
      ]},
      { heading: 'What custom business software can bring together', paragraphs: [
        'A tailored system can connect the records and actions that belong to one business process. Depending on the operation, this might include sales, inventory, purchasing, customer records, staff accounts, expenses, bookings, approvals and management reports.',
        'The value is not the number of modules. It is whether the system gives each person the right information and a clear way to complete their work. A small, well-designed workflow can be more useful than a large platform full of features nobody uses.'
      ]},
      { heading: 'Custom software or an off-the-shelf product?', paragraphs: [
        'Off-the-shelf software is often the sensible starting point when it already supports the process, integrations and level of control a business needs. It may be faster to adopt and less expensive to maintain than commissioning a new system.',
        'Custom development becomes worth exploring when important workflows do not fit available products, the business needs specific integrations or permissions, or the cost and limitations of workarounds have become significant. Compare the full cost of setup, subscriptions, training, data migration, support and future changes—not only the initial price.'
      ]},
      { heading: 'Plan the first version around one real workflow', paragraphs: [
        'Start by describing one process from beginning to end. For example, explain how a sale is recorded, how stock changes, who handles a return and what the owner needs to see at the end of the day. Identify the people involved, the information they need and the decisions they make.',
        'Then define a first release that solves the most expensive or frequent problem. Agree user roles, data fields, reports, integrations, security requirements and what is deliberately outside the first scope. This keeps the project testable and makes future improvements easier to prioritise.'
      ]},
      { heading: 'Do not overlook data, access and support', paragraphs: [
        'Business software often contains customer, financial or operational information. Plan who can view, add, edit or export each type of record. Use individual accounts, appropriate permissions, reliable backups and a clear process for removing access when someone leaves the organisation.',
        'Also decide who owns the data, how it can be exported, who maintains the system and how problems will be reported. A useful handover should cover access, important workflows and ongoing operating costs.'
      ]},
      { heading: 'How MifiTech approaches business software projects', paragraphs: [
        'MifiTech plans custom web applications and business software around the workflows a business needs to improve. That can include connected inventory, sales, staff roles, customer records and reporting, with the first release scoped around the most important operational needs.',
        'For a practical example, explore the Garrison Market project, which focuses on inventory and day-to-day business operations. If spreadsheets or disconnected tools are slowing your team down, describe the process you want to improve and start a conversation with MifiTech.'
      ]}
    ],
    related: [
      { label: 'Business management software', href: '/business-management-software', description: 'Explore software for sales, inventory, customers, staff and reporting.' },
      { label: 'Custom web application development', href: '/web-application-development', description: 'See how tailored browser-based systems are planned and built.' },
      { label: 'Garrison Market case study', href: '/projects/garrison-market', description: 'Explore an inventory and business operations product.' },
      { label: 'Inventory management software', href: '/inventory-management-software', description: 'Explore stock control, movement history and staff permissions.' },
      { label: 'Discuss a software project', href: '/#contact', description: 'Tell MifiTech about the workflow you want to improve.' }
    ]
  }

  ,
  {
    slug: 'ecommerce-website-features-that-help-customers-buy',
    title: 'E-commerce website features that make buying easier',
    description: 'A practical guide to product pages, search, checkout, payments, delivery information and store management features that help online shoppers complete an order.',
    category: 'E-commerce',
    publishedAt: '2026-11-30',
    updatedAt: '2026-11-30',
    readTime: '7 min read',
    intro: 'An online store does not need every feature available. It needs the right features for its products, customers and fulfilment process. Prioritise a clear buying journey first, then add functionality that solves a real customer or operational problem.',
    sections: [
      { heading: 'Make products easy to understand', paragraphs: [
        'A useful product page answers the questions a customer is likely to ask before buying. Include a clear product name, accurate description, current price, useful photographs, available sizes or variations and any important care or usage information.',
        'If a product has options such as colour, size or pack quantity, make the choices easy to select and show when an option is unavailable. Explain important conditions such as warranties, returns or made-to-order lead times before the customer reaches checkout.'
      ]},
      { heading: 'Help shoppers find the right item', paragraphs: [
        'Categories and navigation should reflect how customers think about the products. For a larger catalogue, search and filters can help people narrow results by relevant attributes such as size, brand, price range or availability.',
        'Keep category names understandable and avoid filters that do not meaningfully reduce the choices. On mobile, make search and product filtering easy to access without taking over the screen.'
      ]},
      { heading: 'Keep the cart and checkout straightforward', paragraphs: [
        'Customers should be able to review what they are buying, change quantities, remove items and understand the order total. Show delivery charges, taxes or other fees as early as the business can calculate them.',
        'Ask only for information needed to fulfil the order. Make guest checkout available where it suits the business, explain required account creation clearly and provide helpful validation when a field is incomplete.'
      ]},
      { heading: 'Choose payment methods for your customers', paragraphs: [
        'Select payment providers based on the countries you serve, currencies, supported payment methods, settlement arrangements and the provider’s own fees and requirements. Do not advertise a payment option until it has been configured and tested for the store.',
        'Test successful, declined and abandoned payments. Make sure customers receive a clear confirmation and that the business can identify paid, pending and failed orders without relying only on a screenshot or message from the buyer.'
      ]},
      { heading: 'Explain delivery, returns and customer support', paragraphs: [
        'State where the store delivers, how delivery fees are calculated, the expected dispatch or delivery window and how customers can ask about an order. If delivery is confirmed manually, explain that before checkout rather than surprising the buyer later.',
        'Publish a returns and refunds policy that reflects the business’s actual process and applicable rules. Provide a reliable contact route for order questions and explain what information customers should include when asking for help.'
      ]},
      { heading: 'Give the store team practical management tools', paragraphs: [
        'Behind the storefront, staff need a reliable way to manage products, prices, stock, orders and customer updates. Decide which roles can change catalogue information, issue refunds, view customer details or manage settings.',
        'For businesses with frequent stock movement, connect inventory updates to the order workflow where appropriate. Agree how the team will handle cancellations, returns, damaged items and stock corrections so that the online availability remains trustworthy.'
      ]},
      { heading: 'Measure the buying journey after launch', paragraphs: [
        'Review useful measures such as product views, add-to-cart activity, checkout completion, abandoned carts, order errors and repeat purchases. Use analytics in a privacy-conscious way and check that tracking reflects real customer actions.',
        'Ask customers where they experienced confusion and test improvements on phones as well as desktop computers. A simpler checkout or clearer delivery message may be more valuable than adding another complex feature.'
      ]},
      { heading: 'Plan an online store around the way your business operates', paragraphs: [
        'MifiTech builds ecommerce websites around product catalogues, customer journeys and the practical work involved in receiving and fulfilling orders. The right scope depends on catalogue size, payment needs, delivery model, integrations and the team managing the store.',
        'Start with the products you sell, where your customers are located and how an order moves from checkout to delivery. That gives a development team a clearer basis for recommending the features your store actually needs.'
      ]}
    ],
    related: [
      { label: 'E-commerce website development', href: '/ecommerce-website-development', description: 'Explore MifiTech online store development services.' },
      { label: 'Preparing for an e-commerce website', href: '/blog/how-to-prepare-for-an-ecommerce-website-in-nigeria', description: 'Get your products, policies and operations ready for launch.' },
      { label: 'Business management software', href: '/business-management-software', description: 'Explore tools that connect sales, stock and business operations.' },
      { label: 'Inventory management software', href: '/inventory-management-software', description: 'Learn about stock records, stock movements and team permissions.' },
      { label: 'Discuss an online store', href: '/#contact', description: 'Share your catalogue and online selling requirements with MifiTech.' }
    ]
  }

  ,
  {
    slug: 'custom-web-application-examples-for-growing-businesses',
    title: 'Custom web application examples: portals, dashboards, booking systems and more',
    description: 'Explore practical custom web application examples, from customer portals and booking platforms to staff dashboards and workflow automation, and learn when a tailored system makes sense.',
    category: 'Web applications',
    publishedAt: '2026-11-30',
    updatedAt: '2026-11-30',
    readTime: '8 min read',
    intro: 'A web application is software people use through a web browser to complete tasks, manage information or work with a business. Unlike a standard marketing website, it can include sign-in, user-specific data, forms, workflows and connections to other services. The right application starts with a real task that needs to become easier, clearer or more reliable.',
    sections: [
      { heading: 'Customer portals for self-service', paragraphs: [
        'A customer portal gives each customer a private place to view relevant information or complete tasks. Depending on the business, it might show order progress, invoices, documents, support requests, account details or service history.',
        'Portals are most useful when customers repeatedly ask for the same updates or need access to information outside business hours. Plan what each customer is allowed to see and make sure one account can never access another customer’s records.'
      ]},
      { heading: 'Booking and appointment platforms', paragraphs: [
        'A booking application can let customers choose a service, view available times, submit their details and receive confirmation. Staff may need a separate calendar or dashboard to manage availability, reschedule appointments and record whether a booking was completed.',
        'The design should account for time zones, service duration, cancellations, reminders and cases where a booking needs manual approval. Payment can be added where the business process and provider support it, but it should not be assumed to be a simple plug-in step.'
      ]},
      { heading: 'Dashboards for owners and teams', paragraphs: [
        'A dashboard brings important operational information into one view. A business might need to see sales, stock levels, outstanding tasks, expenses, bookings or customer activity without opening several unrelated tools.',
        'A useful dashboard is built around decisions, not decoration. Show the measures people act on, explain where the data comes from and provide a route to the underlying records when someone needs more detail.'
      ]},
      { heading: 'Inventory and operations systems', paragraphs: [
        'An inventory application can record products, stock movements, purchases, sales, adjustments and low-stock levels. More involved systems may also handle multiple locations, staff permissions, consignment, wastage or debts where those concepts genuinely match the business operation.',
        'Before building, map how stock enters the business, moves between locations, gets reserved for orders and is corrected when counts do not match. Clear movement records and user permissions are essential for trustworthy stock information.'
      ]},
      { heading: 'Workflow and approval tools', paragraphs: [
        'Some businesses need a structured way to move work between people. A workflow application might collect a request, assign an owner, request approval, track progress and keep a record of the final decision.',
        'Examples include leave requests, purchase approvals, service jobs, onboarding tasks and internal issue tracking. Start by documenting the current steps, exceptions and people responsible; then automate only the parts that are stable and understood.'
      ]},
      { heading: 'Integrations that connect existing services', paragraphs: [
        'A custom application may need to exchange information with payment providers, email services, accounting tools, maps, messaging platforms or an existing database. Integrations can reduce duplicate entry, but each one introduces provider requirements, failure cases and ongoing maintenance.',
        'Identify which system owns each important record and what should happen if an external service is unavailable. Use secure credentials, validate incoming data and avoid treating a successful API response as proof that an entire business process is complete.'
      ]},
      { heading: 'When should you build custom instead of buying?', paragraphs: [
        'A ready-made product is usually a good first option when it already supports the workflow, access rules, integrations and reporting the business needs. It may be quicker to configure and easier to maintain than a bespoke application.',
        'Custom development is worth evaluating when a critical process does not fit available products, different systems need to work together in a specific way or workarounds are creating recurring costs and errors. Compare subscription, configuration, training, migration, support and future change costs—not only the development quote.'
      ]},
      { heading: 'Define a useful first release', paragraphs: [
        'Choose one user group and one important workflow for the first version. Write down the steps, the information required, the permissions each role needs and what a successful outcome looks like. Keep secondary features in a later-phase list rather than expanding the first release indefinitely.',
        'Plan for mobile use, accessibility, security, backups, testing and data export from the beginning. Agree who will own the application, maintain it and support users after launch. A focused first release gives the team something real to test and improve.'
      ]},
      { heading: 'Build around the work, not a feature checklist', paragraphs: [
        'MifiTech develops websites, custom web applications and business tools around the tasks a business needs to support. The appropriate solution depends on the people using it, the information it handles, the systems it must connect and the operational problem it is intended to solve.',
        'If your team is considering a customer portal, booking platform, dashboard or internal workflow tool, describe the current process and where it breaks down. That is a stronger starting point for scoping a useful application than beginning with a long list of features.'
      ]}
    ],
    related: [
      { label: 'Custom web application development', href: '/web-application-development', description: 'Explore MifiTech custom application development.' },
      { label: 'Business management software', href: '/business-management-software', description: 'See how connected business tools can support daily operations.' },
      { label: 'When to replace spreadsheets with custom software', href: '/blog/when-your-business-needs-custom-software', description: 'Understand the signs that existing tools are holding a workflow back.' },
      { label: 'Discuss a web application', href: '/#contact', description: 'Tell MifiTech about the workflow or customer experience you want to build.' }
    ]
  }

  ,
  {
    slug: 'website-vs-web-application-what-businesses-need',
    title: 'Website vs web application: what does your business actually need?',
    description: 'Understand the difference between a business website and a web application, with examples, decision points and practical guidance for choosing the right digital solution.',
    category: 'Digital strategy',
    publishedAt: '2026-11-30',
    updatedAt: '2026-11-30',
    readTime: '7 min read',
    intro: 'A business website and a web application can both run in a browser, but they solve different problems. A website mainly helps people discover, understand and contact a business. A web application lets users sign in, work with information or complete tasks through an interactive system. Some projects need one; others benefit from combining both.',
    sections: [
      { heading: 'What a business website is designed to do', paragraphs: [
        'A business website presents information to visitors. It commonly includes pages about the company, its services, products, location, portfolio, pricing approach and contact options. Its job is to help the right people understand the offer and take a next step such as making an enquiry, booking a call or purchasing a product.',
        'A website may include forms, a blog, a catalogue or a checkout. Those features do not automatically make the whole project a custom web application. The important question is whether visitors mainly consume information or need to use a system that manages individual accounts, records and workflows.'
      ]},
      { heading: 'What a web application does differently', paragraphs: [
        'A web application provides interactive functionality around users, data and tasks. People may sign in, see information specific to their account, create or update records, manage bookings, approve requests or monitor activity. The system usually has application logic and a database behind the interface.',
        'Examples include customer portals, staff dashboards, booking platforms, inventory systems, project workspaces and internal business tools. Access rules matter because different users may need different permissions and views.'
      ]},
      { heading: 'Examples: which type of project fits?', paragraphs: [
        'A service business that needs to explain its packages, show completed work and receive enquiries may need a well-structured website. A retailer that wants to display products and accept orders may need an ecommerce website with store-management features.',
        'A company that needs staff to record stock movements, track expenses and review operational reports may need a web application. A membership organisation that gives each member a private account and access to their own records may need a portal. These examples can overlap, so define the required tasks before choosing the technology.'
      ], bullets: [
        'Business website: service information, company profile, portfolio, FAQs and enquiry forms.',
        'Ecommerce website: product catalogue, cart, checkout, payment and order management.',
        'Web application: sign-in, user-specific records, dashboards, permissions and workflows.',
        'Combined platform: public marketing pages connected to a private customer or staff application.'
      ]},
      { heading: 'Questions to help choose the right solution', paragraphs: [
        'Start with the people who will use the project and what they need to accomplish. Will most visitors read information and contact the business, or will users return regularly to complete tasks and manage records? Does each user need a private account? Must the system remember changes and show different information to different roles?',
        'Also consider integrations, data sensitivity, reporting, expected usage and who will maintain the solution. These requirements influence the architecture, testing and ongoing operating costs.'
      ]},
      { heading: 'Avoid building more than the business needs', paragraphs: [
        'A custom application is not automatically better than an established product. If a hosted booking service, ecommerce platform or business tool already handles the required process, configuring it may be faster and simpler. Compare limitations, subscription costs, data access, integrations and support before deciding.',
        'Custom development is worth evaluating when important workflows do not fit existing products, systems need to work together in a specific way or manual workarounds have become costly. Start with the smallest useful scope and validate it with the people who will use it.'
      ]},
      { heading: 'Sometimes the best answer is both', paragraphs: [
        'A public website can explain a service and attract visitors, while a connected application handles what happens after someone becomes a customer. For example, a training company might use public pages to describe courses and a private portal for enrolment, learning materials and progress. A service company might use its website for enquiries and a secure workspace for clients to track jobs.',
        'When both parts are needed, plan the customer journey and the shared data carefully. Make it clear which pages are public, which actions require an account and how information moves between the website and application.'
      ]},
      { heading: 'How MifiTech can help scope the project', paragraphs: [
        'MifiTech designs and develops business websites, ecommerce experiences and custom web applications. The right recommendation depends on the outcome you need, the people involved and the tasks the digital product must support.',
        'If you are unsure which direction to take, describe what customers or staff should be able to do. MifiTech can help turn that workflow into a practical project scope before development begins.'
      ]}
    ],
    related: [
      { label: 'Custom web application development', href: '/web-application-development', description: 'Explore portals, dashboards and browser-based business systems.' },
      { label: 'Website design and development', href: '/website-design', description: 'Explore business websites designed to inform visitors and generate enquiries.' },
      { label: 'E-commerce website development', href: '/ecommerce-website-development', description: 'Plan an online store with catalogue, checkout and order workflows.' },
      { label: 'Discuss your digital project', href: '/#contact', description: 'Explain what your customers or team need to accomplish.' }
    ]
  }

];

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}
