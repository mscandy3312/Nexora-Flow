import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const demoPassword = process.env.SEED_DEMO_PASSWORD?.trim() || "NexoraDemo123!";

function id(key: string): string {
  return `seed_${key}`;
}

function daysFromNow(days: number, hour = 10): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

function daysAgo(days: number, hour = 10): Date {
  return daysFromNow(-days, hour);
}

const stageDefinitions = [
  { key: "NEW", name: "Nuevo", order: 1, probability: 10, color: "#64748b", isWon: false, isLost: false },
  { key: "CONTACTED", name: "Contactado", order: 2, probability: 25, color: "#1f8bfa", isWon: false, isLost: false },
  { key: "QUALIFIED", name: "Calificado", order: 3, probability: 40, color: "#0ea5e9", isWon: false, isLost: false },
  { key: "PROPOSAL", name: "Propuesta", order: 4, probability: 60, color: "#f59e0b", isWon: false, isLost: false },
  { key: "NEGOTIATION", name: "Negociación", order: 5, probability: 80, color: "#8b5cf6", isWon: false, isLost: false },
  { key: "WON", name: "Ganado", order: 6, probability: 100, color: "#14b8a6", isWon: true, isLost: false },
  { key: "LOST", name: "Perdido", order: 7, probability: 0, color: "#f43f5e", isWon: false, isLost: true },
] as const;

async function main() {
  if (process.env.SEED_DEMO !== "true") {
    console.log("SEED_DEMO is not true; skipping demo seed.");
    return;
  }

  const passwordHash = await hashPassword(demoPassword);

  const users = [
    { key: "user_owner_nexora", name: "Andrea Torres", email: "owner@nexora.dev", locale: "es" },
    { key: "user_admin_nexora", name: "Bruno Salas", email: "admin@nexora.dev", locale: "es" },
    { key: "user_manager_nexora", name: "Carla Méndez", email: "manager@nexora.dev", locale: "es" },
    { key: "user_sales_nexora", name: "Diego Herrera", email: "sales@nexora.dev", locale: "es" },
    { key: "user_viewer_nexora", name: "Elena Rojas", email: "viewer@nexora.dev", locale: "en" },
    { key: "user_owner_acme", name: "Diego Ramos", email: "owner@acme.dev", locale: "es" },
  ] as const;

  for (const user of users) {
    const userId = id(user.key);

    await prisma.user.upsert({
      where: { email: user.email },
      create: {
        id: userId,
        name: user.name,
        email: user.email,
        emailVerified: true,
        locale: user.locale,
      },
      update: {
        name: user.name,
        emailVerified: true,
        locale: user.locale,
      },
    });

    await prisma.account.upsert({
      where: { id: id(`account_${user.key}`) },
      create: {
        id: id(`account_${user.key}`),
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
      },
      update: {
        accountId: userId,
        providerId: "credential",
        userId,
        password: passwordHash,
      },
    });

    await prisma.userPreference.upsert({
      where: { userId },
      create: {
        id: id(`preference_${user.key}`),
        userId,
        theme: "system",
      },
      update: {},
    });
  }

  const organizations = [
    {
      key: "org_nexora",
      name: "NEXORA Demo",
      slug: "nexora-demo",
      timezone: "America/Mexico_City",
      plan: "TEAM" as const,
      status: "ACTIVE" as const,
      members: [
        { userKey: "user_owner_nexora", role: "OWNER" as const },
        { userKey: "user_admin_nexora", role: "ADMIN" as const },
        { userKey: "user_manager_nexora", role: "MANAGER" as const },
        { userKey: "user_sales_nexora", role: "SALES_REP" as const },
        { userKey: "user_viewer_nexora", role: "VIEWER" as const },
      ],
    },
    {
      key: "org_acme",
      name: "Acme Demo",
      slug: "acme-demo",
      timezone: "America/Bogota",
      plan: "PRO" as const,
      status: "TRIALING" as const,
      members: [{ userKey: "user_owner_acme", role: "OWNER" as const }],
    },
  ] as const;

  for (const organization of organizations) {
    const organizationId = id(organization.key);

    await prisma.organization.upsert({
      where: { slug: organization.slug },
      create: {
        id: organizationId,
        name: organization.name,
        slug: organization.slug,
        locale: "es",
        timezone: organization.timezone,
      },
      update: {
        name: organization.name,
        locale: "es",
        timezone: organization.timezone,
      },
    });

    await prisma.organizationSettings.upsert({
      where: { organizationId },
      create: {
        id: id(`settings_${organization.key}`),
        organizationId,
        currency: "USD",
        timezone: organization.timezone,
        locale: "es",
        dateFormat: "dd/MM/yyyy",
      },
      update: {
        timezone: organization.timezone,
      },
    });

    await prisma.subscription.upsert({
      where: { organizationId },
      create: {
        id: id(`subscription_${organization.key}`),
        organizationId,
        plan: organization.plan,
        status: organization.status,
        seats: organization.members.length,
        currentPeriodEnd: daysFromNow(30),
      },
      update: {
        plan: organization.plan,
        status: organization.status,
        seats: organization.members.length,
      },
    });

    for (const member of organization.members) {
      await prisma.membership.upsert({
        where: {
          userId_organizationId: {
            userId: id(member.userKey),
            organizationId,
          },
        },
        create: {
          id: id(`membership_${organization.key}_${member.userKey}`),
          userId: id(member.userKey),
          organizationId,
          role: member.role,
          isActive: true,
        },
        update: {
          role: member.role,
          isActive: true,
          deactivatedAt: null,
        },
      });
    }

    const pipelineId = id(`pipeline_${organization.key}`);

    await prisma.pipeline.upsert({
      where: {
        organizationId_name: {
          organizationId,
          name: "Ventas",
        },
      },
      create: {
        id: pipelineId,
        organizationId,
        name: "Ventas",
        isDefault: true,
      },
      update: {
        isDefault: true,
      },
    });

    for (const stage of stageDefinitions) {
      await prisma.pipelineStage.upsert({
        where: {
          pipelineId_key: {
            pipelineId,
            key: stage.key,
          },
        },
        create: {
          id: id(`stage_${organization.key}_${stage.key}`),
          pipelineId,
          ...stage,
        },
        update: {
          name: stage.name,
          order: stage.order,
          probability: stage.probability,
          color: stage.color,
          isWon: stage.isWon,
          isLost: stage.isLost,
        },
      });
    }
  }

  const leads = [
    {
      key: "lead_edtech",
      org: "org_nexora",
      firstName: "Valeria",
      lastName: "Sánchez",
      email: "valeria@edtechinnova.example",
      phone: "+52 55 1234 5678",
      company: "EdTech Innova Latam",
      jobTitle: "Directora Académica",
      source: "LinkedIn",
      status: "PROPOSAL" as const,
      stage: "PROPOSAL",
      owner: "user_owner_nexora",
      value: "15000.00",
      tags: ["educación", "latam"],
      nextFollowUpAt: daysFromNow(1, 11),
      lastContactedAt: daysAgo(2),
    },
    {
      key: "lead_logistica",
      org: "org_nexora",
      firstName: "Mateo",
      lastName: "Fernández",
      email: "mateo@logisticapro.example",
      phone: "+52 81 9876 5432",
      company: "Logística Pro",
      jobTitle: "Gerente de Operaciones",
      source: "Referido",
      status: "CONTACTED" as const,
      stage: "CONTACTED",
      owner: "user_admin_nexora",
      value: "28000.00",
      tags: ["logística", "pyme"],
      nextFollowUpAt: daysFromNow(2, 9),
      lastContactedAt: daysAgo(4),
    },
    {
      key: "lead_estudio",
      org: "org_nexora",
      firstName: "Sofía",
      lastName: "Ramírez",
      email: "sofia@estudiocreativo.example",
      phone: "+52 81 6464 7373",
      company: "Estudio Creativo Norte",
      jobTitle: "Fundadora",
      source: "Instagram",
      status: "NEW" as const,
      stage: "NEW",
      owner: null,
      value: "6500.00",
      tags: ["diseño"],
      nextFollowUpAt: daysFromNow(3, 15),
      lastContactedAt: null,
    },
    {
      key: "lead_pymelab",
      org: "org_nexora",
      firstName: "Andrés",
      lastName: "Silva",
      email: "andres@pymelab.example",
      phone: "+52 33 2222 1100",
      company: "Pyme Lab",
      jobTitle: "CEO",
      source: "Web",
      status: "NEGOTIATION" as const,
      stage: "NEGOTIATION",
      owner: "user_manager_nexora",
      value: "12000.00",
      tags: ["pyme", "software"],
      nextFollowUpAt: daysFromNow(1, 16),
      lastContactedAt: daysAgo(1),
    },
    {
      key: "lead_aurora",
      org: "org_nexora",
      firstName: "Laura",
      lastName: "Méndez",
      email: "laura@institutoaurora.example",
      phone: "+52 55 4444 7788",
      company: "Instituto Aurora",
      jobTitle: "Coordinadora de Admisiones",
      source: "Evento",
      status: "QUALIFIED" as const,
      stage: "QUALIFIED",
      owner: "user_sales_nexora",
      value: "8600.00",
      tags: ["educación"],
      nextFollowUpAt: daysFromNow(4, 10),
      lastContactedAt: daysAgo(3),
    },
    {
      key: "lead_delta",
      org: "org_nexora",
      firstName: "Carlos",
      lastName: "Ruiz",
      email: "carlos@academiadelta.example",
      phone: "+52 81 1212 3434",
      company: "Academia Delta",
      jobTitle: "Director",
      source: "Instagram",
      status: "CONTACTED" as const,
      stage: "CONTACTED",
      owner: "user_sales_nexora",
      value: "2400.00",
      tags: ["educación"],
      nextFollowUpAt: daysFromNow(5, 12),
      lastContactedAt: daysAgo(6),
    },
    {
      key: "lead_consultorav",
      org: "org_nexora",
      firstName: "Valentina",
      lastName: "Ríos",
      email: "valentina@consultorav.example",
      phone: "+52 55 9090 1010",
      company: "Consultora V",
      jobTitle: "Socia Directora",
      source: "Referido",
      status: "PROPOSAL" as const,
      stage: "PROPOSAL",
      owner: "user_owner_nexora",
      value: "15000.00",
      tags: ["consultoría"],
      nextFollowUpAt: daysFromNow(2, 14),
      lastContactedAt: daysAgo(2),
    },
    {
      key: "lead_bienestar",
      org: "org_nexora",
      firstName: "Diego",
      lastName: "Herrera",
      email: "diego@clinicabienestar.example",
      phone: "+52 33 7777 2121",
      company: "Clínica Bienestar",
      jobTitle: "Administrador",
      source: "Facebook",
      status: "NEW" as const,
      stage: "NEW",
      owner: null,
      value: "5200.00",
      tags: ["salud"],
      nextFollowUpAt: daysFromNow(6, 11),
      lastContactedAt: null,
    },
    {
      key: "lead_montana",
      org: "org_nexora",
      firstName: "Mariana",
      lastName: "López",
      email: "mariana@escuelamontana.example",
      phone: "+52 55 3131 4141",
      company: "Escuela Montaña",
      jobTitle: "Rectora",
      source: "Google",
      status: "WON" as const,
      stage: "WON",
      owner: "user_manager_nexora",
      value: "9800.00",
      tags: ["educación", "cerrado"],
      nextFollowUpAt: null,
      lastContactedAt: daysAgo(8),
    },
    {
      key: "lead_taller",
      org: "org_nexora",
      firstName: "Jorge",
      lastName: "Castillo",
      email: "jorge@tallercreativo.example",
      phone: "+52 81 5151 6161",
      company: "Taller Creativo",
      jobTitle: "Fundador",
      source: "LinkedIn",
      status: "LOST" as const,
      stage: "LOST",
      owner: "user_sales_nexora",
      value: "3100.00",
      tags: ["diseño"],
      nextFollowUpAt: null,
      lastContactedAt: daysAgo(14),
      lostReason: "Presupuesto fuera de rango",
    },
    {
      key: "lead_agencia",
      org: "org_nexora",
      firstName: "Paula",
      lastName: "Vega",
      email: "paula@agencianorte.example",
      phone: "+52 55 7171 8181",
      company: "Agencia Norte",
      jobTitle: "Directora de Cuentas",
      source: "Evento",
      status: "NEGOTIATION" as const,
      stage: "NEGOTIATION",
      owner: "user_admin_nexora",
      value: "17500.00",
      tags: ["marketing"],
      nextFollowUpAt: daysFromNow(1, 13),
      lastContactedAt: daysAgo(2),
    },
    {
      key: "lead_andino",
      org: "org_nexora",
      firstName: "Ricardo",
      lastName: "Peña",
      email: "ricardo@grupoandino.example",
      phone: "+52 55 9191 0202",
      company: "Grupo Andino",
      jobTitle: "Gerente Comercial",
      source: "Referido",
      status: "QUALIFIED" as const,
      stage: "QUALIFIED",
      owner: "user_owner_nexora",
      value: "22000.00",
      tags: ["enterprise"],
      nextFollowUpAt: daysFromNow(3, 9),
      lastContactedAt: daysAgo(5),
    },
    {
      key: "acme_servicios",
      org: "org_acme",
      firstName: "Lucía",
      lastName: "Navarro",
      email: "lucia@acme.example",
      phone: "+57 601 555 0101",
      company: "Acme Servicios",
      jobTitle: "Directora Comercial",
      source: "Evento",
      status: "PROPOSAL" as const,
      stage: "PROPOSAL",
      owner: "user_owner_acme",
      value: "42000.00",
      tags: ["enterprise"],
      nextFollowUpAt: daysFromNow(2, 10),
      lastContactedAt: daysAgo(1),
    },
    {
      key: "acme_legal",
      org: "org_acme",
      firstName: "Tomás",
      lastName: "Ibarra",
      email: "tomas@ibarraleal.example",
      phone: "+57 601 555 0202",
      company: "Ibarra Legal",
      jobTitle: "Socio",
      source: "LinkedIn",
      status: "CONTACTED" as const,
      stage: "CONTACTED",
      owner: "user_owner_acme",
      value: "9000.00",
      tags: ["legal"],
      nextFollowUpAt: daysFromNow(4, 15),
      lastContactedAt: daysAgo(3),
    },
    {
      key: "acme_colegio",
      org: "org_acme",
      firstName: "Elena",
      lastName: "Paredes",
      email: "elena@colegiosur.example",
      phone: "+57 601 555 0303",
      company: "Colegio Sur",
      jobTitle: "Directora",
      source: "Web",
      status: "NEW" as const,
      stage: "NEW",
      owner: "user_owner_acme",
      value: "12000.00",
      tags: ["educación"],
      nextFollowUpAt: daysFromNow(5, 11),
      lastContactedAt: null,
    },
    {
      key: "acme_mora",
      org: "org_acme",
      firstName: "Gabriel",
      lastName: "Mora",
      email: "gabriel@moraconsultores.example",
      phone: "+57 601 555 0404",
      company: "Mora Consultores",
      jobTitle: "Fundador",
      source: "Referido",
      status: "WON" as const,
      stage: "WON",
      owner: "user_owner_acme",
      value: "18000.00",
      tags: ["consultoría"],
      nextFollowUpAt: null,
      lastContactedAt: daysAgo(10),
    },
    {
      key: "acme_cortes",
      org: "org_acme",
      firstName: "Natalia",
      lastName: "Cortés",
      email: "natalia@cortesstudio.example",
      phone: "+57 601 555 0505",
      company: "Cortés Studio",
      jobTitle: "Directora Creativa",
      source: "Instagram",
      status: "LOST" as const,
      stage: "LOST",
      owner: "user_owner_acme",
      value: "4500.00",
      tags: ["diseño"],
      nextFollowUpAt: null,
      lastContactedAt: daysAgo(20),
      lostReason: "Proyecto pospuesto",
    },
    {
      key: "acme_foods",
      org: "org_acme",
      firstName: "Hugo",
      lastName: "Benítez",
      email: "hugo@benitezfoods.example",
      phone: "+57 601 555 0606",
      company: "Benítez Foods",
      jobTitle: "Gerente General",
      source: "Evento",
      status: "QUALIFIED" as const,
      stage: "QUALIFIED",
      owner: "user_owner_acme",
      value: "26000.00",
      tags: ["alimentos"],
      nextFollowUpAt: daysFromNow(3, 14),
      lastContactedAt: daysAgo(4),
    },
  ] as const;

  for (const lead of leads) {
    const leadId = id(lead.key);
    const organizationId = id(lead.org);
    const ownerId = lead.owner ? id(lead.owner) : null;
    const wonAt = lead.status === "WON" ? daysAgo(8) : null;
    const lostAt = lead.status === "LOST" ? daysAgo(14) : null;

    await prisma.lead.upsert({
      where: { id: leadId },
      create: {
        id: leadId,
        organizationId,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        jobTitle: lead.jobTitle,
        source: lead.source,
        status: lead.status,
        ownerId,
        createdById: ownerId,
        estimatedValue: lead.value,
        currency: "USD",
        tags: [...lead.tags],
        lastContactedAt: lead.lastContactedAt,
        nextFollowUpAt: lead.nextFollowUpAt,
        wonAt,
        lostAt,
        lostReason: "lostReason" in lead ? lead.lostReason : null,
      },
      update: {
        organizationId,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        jobTitle: lead.jobTitle,
        source: lead.source,
        status: lead.status,
        ownerId,
        createdById: ownerId,
        estimatedValue: lead.value,
        currency: "USD",
        tags: [...lead.tags],
        lastContactedAt: lead.lastContactedAt,
        nextFollowUpAt: lead.nextFollowUpAt,
        wonAt,
        lostAt,
        lostReason: "lostReason" in lead ? lead.lostReason : null,
      },
    });

    const pipelineId = id(`pipeline_${lead.org}`);
    const stageId = id(`stage_${lead.org}_${lead.stage}`);
    const opportunityStatus =
      lead.status === "WON" ? "WON" : lead.status === "LOST" ? "LOST" : "OPEN";
    const stageProbability = stageDefinitions.find((stage) => stage.key === lead.stage)?.probability ?? 0;

    await prisma.opportunity.upsert({
      where: { id: id(`opportunity_${lead.key}`) },
      create: {
        id: id(`opportunity_${lead.key}`),
        organizationId,
        leadId,
        pipelineId,
        stageId,
        ownerId,
        title: `${lead.company} · ${lead.firstName}`,
        value: lead.value,
        currency: "USD",
        probability: stageProbability,
        status: opportunityStatus,
        expectedCloseAt: lead.nextFollowUpAt ?? daysFromNow(14),
        wonAt,
        lostAt,
        lostReason: "lostReason" in lead ? lead.lostReason : null,
      },
      update: {
        organizationId,
        leadId,
        pipelineId,
        stageId,
        ownerId,
        title: `${lead.company} · ${lead.firstName}`,
        value: lead.value,
        currency: "USD",
        probability: stageProbability,
        status: opportunityStatus,
        expectedCloseAt: lead.nextFollowUpAt ?? daysFromNow(14),
        wonAt,
        lostAt,
        lostReason: "lostReason" in lead ? lead.lostReason : null,
      },
    });
  }

  const tasks = [
    {
      key: "task_cotizacion",
      org: "org_nexora",
      title: "Enviar cotización formal",
      description: "Incluir descuento por volumen y alcance de implementación.",
      status: "TODO" as const,
      priority: "HIGH" as const,
      lead: "lead_edtech",
      assignee: "user_owner_nexora",
      creator: "user_owner_nexora",
      dueDate: daysFromNow(1, 12),
    },
    {
      key: "task_seguimiento",
      org: "org_nexora",
      title: "Llamada de seguimiento",
      description: "Confirmar interés después de la demostración.",
      status: "IN_PROGRESS" as const,
      priority: "MEDIUM" as const,
      lead: "lead_logistica",
      assignee: "user_sales_nexora",
      creator: "user_admin_nexora",
      dueDate: daysFromNow(0, 16),
    },
    {
      key: "task_propuesta_agencia",
      org: "org_nexora",
      title: "Revisar propuesta con legal",
      description: "Validar condiciones de contrato antes de enviar.",
      status: "TODO" as const,
      priority: "URGENT" as const,
      lead: "lead_agencia",
      assignee: "user_admin_nexora",
      creator: "user_owner_nexora",
      dueDate: daysFromNow(2, 10),
    },
    {
      key: "task_demo_aurora",
      org: "org_nexora",
      title: "Demo de pipeline",
      description: "Mostrar automatizaciones y reportes al equipo de admisiones.",
      status: "TODO" as const,
      priority: "HIGH" as const,
      lead: "lead_aurora",
      assignee: "user_sales_nexora",
      creator: "user_manager_nexora",
      dueDate: daysFromNow(3, 9),
    },
    {
      key: "task_onboarding_montana",
      org: "org_nexora",
      title: "Kickoff de implementación",
      description: "Agendar sesión inicial con el equipo de la escuela.",
      status: "DONE" as const,
      priority: "MEDIUM" as const,
      lead: "lead_montana",
      assignee: "user_manager_nexora",
      creator: "user_manager_nexora",
      dueDate: daysAgo(2, 11),
      completedAt: daysAgo(2, 15),
    },
    {
      key: "task_recontacto_delta",
      org: "org_nexora",
      title: "Recontactar a Carlos",
      description: "Retomar conversación después de la feria.",
      status: "TODO" as const,
      priority: "LOW" as const,
      lead: "lead_delta",
      assignee: "user_sales_nexora",
      creator: "user_sales_nexora",
      dueDate: daysAgo(1, 12),
    },
    {
      key: "task_acme",
      org: "org_acme",
      title: "Preparar propuesta enterprise",
      description: "Revisar requisitos de integración y seguridad.",
      status: "TODO" as const,
      priority: "URGENT" as const,
      lead: "acme_servicios",
      assignee: "user_owner_acme",
      creator: "user_owner_acme",
      dueDate: daysFromNow(1, 10),
    },
    {
      key: "task_acme_foods",
      org: "org_acme",
      title: "Enviar caso de éxito",
      description: "Compartir referencias del sector alimentos.",
      status: "IN_PROGRESS" as const,
      priority: "MEDIUM" as const,
      lead: "acme_foods",
      assignee: "user_owner_acme",
      creator: "user_owner_acme",
      dueDate: daysFromNow(2, 15),
    },
  ] as const;

  for (const task of tasks) {
    const organizationId = id(task.org);
    const completedAt = "completedAt" in task ? task.completedAt : null;

    await prisma.task.upsert({
      where: { id: id(task.key) },
      create: {
        id: id(task.key),
        organizationId,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        completedAt,
        leadId: id(task.lead),
        assigneeId: id(task.assignee),
        createdById: id(task.creator),
      },
      update: {
        organizationId,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        completedAt,
        leadId: id(task.lead),
        assigneeId: id(task.assignee),
        createdById: id(task.creator),
      },
    });
  }

  const activities = [
    {
      key: "activity_edtech_call",
      org: "org_nexora",
      type: "CALL" as const,
      subject: "Llamada de descubrimiento",
      content: "Interesados en centralizar prospectos y tareas del equipo comercial.",
      lead: "lead_edtech",
      user: "user_owner_nexora",
      actorName: "Andrea Torres",
      createdAt: daysAgo(2, 11),
    },
    {
      key: "activity_logistica_email",
      org: "org_nexora",
      type: "EMAIL" as const,
      subject: "Envío de casos de éxito",
      content: "Se compartieron referencias de implementaciones logísticas.",
      lead: "lead_logistica",
      user: "user_admin_nexora",
      actorName: "Bruno Salas",
      createdAt: daysAgo(4, 9),
    },
    {
      key: "activity_pymelab_meeting",
      org: "org_nexora",
      type: "MEETING" as const,
      subject: "Revisión de propuesta",
      content: "Avanzamos a negociación. Pendiente validar alcance de migración.",
      lead: "lead_pymelab",
      user: "user_manager_nexora",
      actorName: "Carla Méndez",
      createdAt: daysAgo(1, 17),
    },
    {
      key: "activity_aurora_note",
      org: "org_nexora",
      type: "NOTE" as const,
      subject: "Necesidad detectada",
      content: "Requieren reportes por programa y seguimiento de admisiones.",
      lead: "lead_aurora",
      user: "user_sales_nexora",
      actorName: "Diego Herrera",
      createdAt: daysAgo(3, 13),
    },
    {
      key: "activity_montana_status",
      org: "org_nexora",
      type: "STATUS_CHANGE" as const,
      subject: "Prospecto ganado",
      content: "Se cerró la implementación para el próximo ciclo escolar.",
      lead: "lead_montana",
      user: "user_manager_nexora",
      actorName: "Carla Méndez",
      createdAt: daysAgo(8, 16),
    },
    {
      key: "activity_acme_meeting",
      org: "org_acme",
      type: "MEETING" as const,
      subject: "Reunión inicial",
      content: "Se revisó el alcance y los requisitos de seguridad.",
      lead: "acme_servicios",
      user: "user_owner_acme",
      actorName: "Diego Ramos",
      createdAt: daysAgo(1, 15),
    },
    {
      key: "activity_acme_followup",
      org: "org_acme",
      type: "FOLLOW_UP" as const,
      subject: "Seguimiento de propuesta",
      content: "Confirmaron interés en el módulo de reportes.",
      lead: "acme_foods",
      user: "user_owner_acme",
      actorName: "Diego Ramos",
      createdAt: daysAgo(3, 10),
    },
  ] as const;

  for (const activity of activities) {
    await prisma.activity.upsert({
      where: { id: id(activity.key) },
      create: {
        id: id(activity.key),
        organizationId: id(activity.org),
        type: activity.type,
        subject: activity.subject,
        content: activity.content,
        leadId: id(activity.lead),
        userId: id(activity.user),
        actorName: activity.actorName,
        createdAt: activity.createdAt,
      },
      update: {
        organizationId: id(activity.org),
        type: activity.type,
        subject: activity.subject,
        content: activity.content,
        leadId: id(activity.lead),
        userId: id(activity.user),
        actorName: activity.actorName,
        createdAt: activity.createdAt,
      },
    });
  }

  const notes = [
    {
      key: "note_edtech",
      org: "org_nexora",
      lead: "lead_edtech",
      author: "user_owner_nexora",
      content: "Buscan lanzar el CRM antes del próximo trimestre. Decisión involucra a dirección académica y finanzas.",
    },
    {
      key: "note_pymelab",
      org: "org_nexora",
      lead: "lead_pymelab",
      author: "user_manager_nexora",
      content: "Piden integración con su herramienta actual de facturación. Validar alcance técnico.",
    },
    {
      key: "note_aurora",
      org: "org_nexora",
      lead: "lead_aurora",
      author: "user_sales_nexora",
      content: "Tienen 3 programas activos y necesitan reportes separados por sede.",
    },
    {
      key: "note_acme_servicios",
      org: "org_acme",
      lead: "acme_servicios",
      author: "user_owner_acme",
      content: "Requieren SSO para el próximo año. Documentar como roadmap enterprise.",
    },
  ] as const;

  for (const note of notes) {
    await prisma.note.upsert({
      where: { id: id(note.key) },
      create: {
        id: id(note.key),
        organizationId: id(note.org),
        leadId: id(note.lead),
        authorId: id(note.author),
        content: note.content,
      },
      update: {
        organizationId: id(note.org),
        leadId: id(note.lead),
        authorId: id(note.author),
        content: note.content,
      },
    });
  }

  const notifications = [
    {
      key: "notification_owner_task",
      org: "org_nexora",
      user: "user_owner_nexora",
      type: "TASK_ASSIGNED" as const,
      title: "Nueva tarea asignada",
      body: "Enviar cotización formal a EdTech Innova Latam.",
      href: "/tasks",
    },
    {
      key: "notification_admin_lead",
      org: "org_nexora",
      user: "user_admin_nexora",
      type: "LEAD_ASSIGNED" as const,
      title: "Prospecto asignado",
      body: "Logística Pro fue asignado a tu cartera.",
      href: "/leads/seed_lead_logistica",
    },
    {
      key: "notification_sales_due",
      org: "org_nexora",
      user: "user_sales_nexora",
      type: "TASK_DUE" as const,
      title: "Tarea vencida",
      body: "Recontactar a Carlos de Academia Delta.",
      href: "/tasks",
    },
    {
      key: "notification_acme_owner",
      org: "org_acme",
      user: "user_owner_acme",
      type: "TASK_DUE" as const,
      title: "Propuesta enterprise pendiente",
      body: "La propuesta de Acme Servicios vence mañana.",
      href: "/tasks",
    },
  ] as const;

  for (const notification of notifications) {
    await prisma.notification.upsert({
      where: { id: id(notification.key) },
      create: {
        id: id(notification.key),
        organizationId: id(notification.org),
        userId: id(notification.user),
        type: notification.type,
        title: notification.title,
        body: notification.body,
        href: notification.href,
      },
      update: {
        organizationId: id(notification.org),
        userId: id(notification.user),
        type: notification.type,
        title: notification.title,
        body: notification.body,
        href: notification.href,
      },
    });
  }

  await prisma.invitation.upsert({
    where: { token: "seed_invitation_acme" },
    create: {
      id: id("invitation_acme"),
      organizationId: id("org_acme"),
      email: "invite@acme.dev",
      role: "SALES_REP",
      token: "seed_invitation_acme",
      invitedById: id("user_owner_acme"),
      expiresAt: daysFromNow(7),
    },
    update: {
      email: "invite@acme.dev",
      role: "SALES_REP",
      expiresAt: daysFromNow(7),
      revokedAt: null,
      acceptedAt: null,
    },
  });

  await prisma.auditLog.upsert({
    where: { id: id("audit_seed") },
    create: {
      id: id("audit_seed"),
      organizationId: id("org_nexora"),
      actorId: id("user_owner_nexora"),
      actorName: "Andrea Torres",
      action: "SEED_DEMO",
      module: "system",
      entityType: "SYSTEM",
      metadata: {
        organizations: organizations.length,
        users: users.length,
        leads: leads.length,
        tasks: tasks.length,
      },
    },
    update: {
      actorName: "Andrea Torres",
      module: "system",
      metadata: {
        organizations: organizations.length,
        users: users.length,
        leads: leads.length,
        tasks: tasks.length,
      },
    },
  });

  console.log(
    `Seed complete: ${users.length} users, ${organizations.length} organizations, ${leads.length} leads, ${tasks.length} tasks.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
