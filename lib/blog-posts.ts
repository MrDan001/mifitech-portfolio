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
      { label: 'Website design in Nigeria', href: '/website-design-nigeria', description: 'Explore MifiTech website design and development services.' },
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
      { label: 'E-commerce website development', href: '/ecommerce-website-development-nigeria', description: 'See how MifiTech approaches online store projects.' },
      { label: 'Business management software', href: '/business-management-software-nigeria', description: 'Explore tools for connected sales, stock and operations.' },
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
      { label: 'Business management software', href: '/business-management-software-nigeria', description: 'Explore software for sales, inventory, customers, staff and reporting.' },
      { label: 'Custom web application development', href: '/custom-web-application-development-nigeria', description: 'See how tailored browser-based systems are planned and built.' },
      { label: 'Garrison Market case study', href: '/projects/garrison-market', description: 'Explore an inventory and business operations product.' },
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
      { label: 'E-commerce website development', href: '/ecommerce-website-development-nigeria', description: 'Explore MifiTech online store development services.' },
      { label: 'Preparing for an e-commerce website', href: '/blog/how-to-prepare-for-an-ecommerce-website-in-nigeria', description: 'Get your products, policies and operations ready for launch.' },
      { label: 'Business management software', href: '/business-management-software-nigeria', description: 'Explore tools that connect sales, stock and business operations.' },
      { label: 'Discuss an online store', href: '/#contact', description: 'Share your catalogue and online selling requirements with MifiTech.' }
    ]
  }

];

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}
