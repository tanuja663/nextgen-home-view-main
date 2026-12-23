# Dream House Visualizer

I need you to FIX and UPGRADE the existing 3D house visualization in my AI House Planner project.

IMPORTANT:

Do NOT rebuild the entire project.

Do NOT remove existing working features.

Do NOT change the authentication, dashboard, database, house-generation logic, or existing APIs unless absolutely necessary.

The current 3D output is technically working, but visually it is too basic. It currently looks like a simple white architectural block model with walls and windows.

I want you to replace the current basic 3D visualization with a much more realistic, premium architectural interior visualization similar to a professional 3D home-design application.

====================================================

CURRENT PROBLEM

====================================================

The current output has:

- Simple white walls

- Basic windows

- Empty rooms

- Very little furniture

- Flat/basic materials

- Basic lighting

- No realistic interior atmosphere

- No proper room visualization

- No realistic floor finishes

- No realistic furniture

- No detailed kitchen

- No detailed bathroom

- No detailed bedrooms

- No realistic living room

- Weak visual depth

- The model looks like a technical/blockout model instead of a finished house visualization

DO NOT keep this visual style.

====================================================

TARGET RESULT

====================================================

The final result should look like a realistic architectural 3D interior visualization.

Think of the output as:

"Google Earth / professional architectural visualization / modern home planner"

rather than:

"simple Three.js boxes."

The user should be able to look at the generated house and immediately understand:

"This is what my house could look like after construction."

====================================================

REFERENCE STYLE

====================================================

Use the previously generated reference image in this conversation as the visual target.

The target style contains:

- Isometric/cutaway 3D house view

- Realistic furniture

- Bedrooms with beds

- Living room with sofas

- Dining table and chairs

- Kitchen cabinets and appliances

- Bathrooms with toilet, sink and shower

- Floor tiles

- Rugs

- Curtains

- Indoor plants

- Wall paintings

- Lamps

- Wooden doors

- Large windows

- Balconies

- Balcony railings

- Stairs

- Realistic wall thickness

- Warm interior lighting

- Realistic shadows

- Premium architectural materials

- Clean modern appearance

The generated model does NOT need to be pixel-identical to the reference.

However, it must match the same LEVEL OF DETAIL and QUALITY.

====================================================

1. KEEP THE EXISTING HOUSE PLAN DATA

====================================================

Do NOT replace the existing generated floor-plan JSON.

Use the existing room data as the source of truth.

For example:

{

  room:

  {

    name,

    x,

    y,

    width,

    depth,

    floor,

    type

  }

}

Convert the existing 2D room data into a detailed 3D environment.

The 3D model must remain synchronized with the generated floor plan.

If the floor plan changes:

The 3D model must change automatically.

====================================================

2. REALISTIC ROOM GENERATION

====================================================

Create dedicated procedural components for different room types.

Create components such as:

Bedroom3D

LivingRoom3D

Kitchen3D

Bathroom3D

DiningRoom3D

StudyRoom3D

PoojaRoom3D

Balcony3D

Parking3D

Staircase3D

Do NOT use one generic box for every room.

Each room type must have different furniture and visual characteristics.

====================================================

3. BEDROOM

====================================================

A bedroom should contain:

- Bed

- Mattress

- Pillows

- Bedsheet

- Bedside tables

- Lamps

- Wardrobe

- Curtains

- Window

- Rug

- Small plants/decorations

- Wall art where appropriate

Use realistic proportions.

The bed should NOT be a simple rectangular cube.

Use multiple meshes/components to create:

Mattress

Pillows

Headboard

Bed frame

Bedside table

Lamp

====================================================

4. LIVING ROOM

====================================================

The living room should contain:

- Sofa

- Coffee table

- TV

- TV console

- Rug

- Side tables

- Indoor plants

- Wall decoration

- Curtains

- Windows

Create a proper seating arrangement.

Do not leave the living room empty.

====================================================

5. DINING ROOM

====================================================

Add:

- Dining table

- 4–8 chairs depending on available space

- Pendant light

- Small decorative elements

The dining furniture must be placed within the room boundaries.

====================================================

6. KITCHEN

====================================================

Create a detailed kitchen.

Include:

- Lower cabinets

- Upper cabinets

- Countertop

- Sink

- Stove

- Oven

- Refrigerator

- Kitchen island where space allows

- Small lighting fixtures

Use different materials for:

Cabinets

Countertop

Floor

Walls

Metal appliances

The kitchen should look like an actual modern kitchen.

====================================================

7. BATHROOM

====================================================

Create:

- Toilet

- Wash basin

- Mirror

- Shower area

- Shower glass

- Floor tiles

- Wall tiles

- Small storage

Do NOT represent the bathroom as an empty box.

====================================================

8. STAIRS

====================================================

If the design contains multiple floors:

Generate an actual staircase.

Use:

- Steps

- Railing

- Landing

- Proper proportions

The staircase should visually connect floors.

====================================================

9. BALCONY

====================================================

If balcony is selected:

Generate:

- Balcony floor

- Glass/metal railing

- Outdoor chairs

- Small table

- Plants

Make sure the railing is clearly visible.

====================================================

10. WINDOWS

====================================================

Improve the current windows.

Each window should have:

- Frame

- Glass

- Wall opening

- Proper depth

- Optional curtains

Use transparent/reflective glass where appropriate.

Do not represent windows as flat blue rectangles.

====================================================

11. DOORS

====================================================

Create proper doors.

Each door should have:

- Door panel

- Frame

- Handle

- Correct thickness

- Opening direction where practical

Interior doors should be visible between rooms.

====================================================

12. WALLS

====================================================

Create proper wall thickness.

Do not simply create flat planes.

Walls should have:

- Thickness

- Interior material

- Exterior material

- Proper openings for doors/windows where practical

====================================================

13. FLOOR MATERIALS

====================================================

Replace the current flat floor colors.

Use different procedural materials for:

Living room:

Polished tile / wood

Bedroom:

Wood/laminate + rug

Kitchen:

Tile

Bathroom:

Ceramic tile

Balcony:

Outdoor tile

Use:

MeshStandardMaterial

with:

roughness

metalness

normal-like detailing where practical

If external textures are used, keep them lightweight and use legal/free assets only.

====================================================

14. CEILING

====================================================

Add ceilings where appropriate.

However, make the ceiling removable or transparent in the main visualization so the user can see the interior.

Add:

SHOW ROOF

HIDE ROOF

and preferably:

SHOW CEILING

HIDE CEILING

====================================================

15. REALISTIC LIGHTING

====================================================

This is extremely important.

The current lighting looks flat.

Use:

AmbientLight

DirectionalLight

PointLight

SpotLight

Use warm lights inside rooms.

Add sunlight from outside.

Enable:

shadows

where performance allows.

Create a realistic lighting hierarchy.

Example:

Outdoor sunlight

+

Ambient illumination

+

Ceiling lights

+

Table lamps

+

Kitchen lights

The scene should have depth and shadows.

====================================================

16. MATERIALS

====================================================

Use realistic materials.

Examples:

Walls:

light warm/off-white

Wood:

natural wood tones

Glass:

transparent slightly reflective

Metal:

moderate metalness

Floor:

tile/wood

Furniture:

fabric/wood/leather-like materials

Avoid making everything white.

Avoid using only MeshBasicMaterial.

Prefer:

MeshStandardMaterial

or:

MeshPhysicalMaterial

where appropriate.

====================================================

17. FURNITURE SYSTEM

====================================================

Create reusable furniture components.

For example:

Bed

Sofa

Chair

DiningTable

DiningChair

CoffeeTable

TVUnit

Wardrobe

KitchenCounter

KitchenCabinet

Refrigerator

Stove

Sink

Toilet

WashBasin

Shower

Lamp

Plant

Rug

Desk

Each component should accept props such as:

position

rotation

scale

color

material

This will make the system reusable.

====================================================

18. PROCEDURAL VS EXTERNAL 3D MODELS

====================================================

Prefer procedural geometry for simple furniture.

For more detailed objects, you MAY use GLTF/GLB models.

If using external models:

- Use only free/legal assets

- Store them in public/models/

- Do not use copyrighted models

- Do not depend on external URLs that can disappear

- Handle model loading failures

If models are unavailable, use procedural fallback components.

The application must still work.

====================================================

19. CAMERA

====================================================

The current camera should be improved.

Default camera:

- Isometric perspective

- Slightly elevated

- Shows multiple rooms

- Shows furniture

- Shows balconies

- Shows interior clearly

Do not start too far away.

Do not start extremely close.

The user should immediately understand the house.

Use OrbitControls.

Provide:

Orbit

Zoom

Pan

Reset View

====================================================

20. CUTAWAY / INTERIOR VIEW

====================================================

This is very important.

The user should NOT see a closed building that hides the interior.

Create a cutaway-style visualization.

The roof should be hidden by default for the interior mode.

Optionally make selected exterior walls semi-transparent or hide them.

Provide:

Interior View

Exterior View

Interior View:

- Roof hidden

- Interior visible

- Furniture visible

- Rooms clearly visible

Exterior View:

- Full building

- Roof visible

- Exterior walls

- Windows

- Balcony

- Garden

- Parking

====================================================

21. FLOOR SELECTOR

====================================================

If the house has multiple floors:

Create a floor selector:

Ground Floor

First Floor

Second Floor

When a floor is selected:

Only the selected floor should be emphasized/visible.

Allow:

"All Floors"

option as well.

====================================================

22. ROOM INFORMATION

====================================================

When the user clicks a room:

Show a small information panel:

Room:

Master Bedroom

Dimensions:

14 × 16 ft

Area:

224 sq.ft

Floor:

First Floor

Also highlight the selected room.

====================================================

23. 3D VIEW CONTROLS

====================================================

Place controls INSIDE the 3D viewer.

Controls:

Orbit

Zoom

Pan

Reset

Additional controls:

Interior / Exterior

Show Roof

Hide Roof

Floor Selector

Day / Night

Show Walls

Hide Walls

Make the controls visually clean and premium.

====================================================

24. DAY / NIGHT MODE

====================================================

Implement a Day/Night toggle.

DAY:

- Bright sunlight

- Natural environment

NIGHT:

- Dark exterior

- Warm interior lights

- Windows glowing

- Interior lamps visible

====================================================

25. ENVIRONMENT

====================================================

For exterior view add:

- Ground

- Grass

- Small plants

- Trees where appropriate

- Driveway

- Parking area

Keep it lightweight.

Do not overload the scene.

====================================================

26. PERFORMANCE

====================================================

This must remain a web application.

Do NOT create thousands of unnecessary meshes.

Use:

InstancedMesh where useful

Reusable geometries

Reusable materials

Low/medium-poly furniture

Lazy loading for heavy assets

Use Suspense and loading indicators for models.

Target smooth interaction.

====================================================

27. RESPONSIVE DESIGN

====================================================

The 3D viewer must work on:

Desktop

Laptop

Tablet

On smaller screens:

- Controls should become compact

- Floor selector should remain accessible

- Canvas should resize correctly

====================================================

28. VISUAL QUALITY

====================================================

The final output should look:

Premium

Modern

Realistic

Architectural

Furnished

Warm

Detailed

Professional

It should NOT look:

Empty

Flat

White-only

Wireframe

Blocky

Prototype-like

Unfinished

Low-detail

====================================================

29. DO NOT BREAK EXISTING FEATURES

====================================================

Before changing anything:

Inspect the existing implementation.

Find:

- Current 3D viewer component

- Current floor plan data

- Current room generation logic

- Current Three.js setup

- Current React Three Fiber setup

Modify the existing system rather than creating a duplicate viewer.

Preserve:

Authentication

Dashboard

House creation

Saved designs

MongoDB

API

Floor plan generation

2D plan

====================================================

30. IMPLEMENTATION ORDER

====================================================

Do this in this exact order:

STEP 1

Inspect the current code.

STEP 2

Identify the existing 3D viewer.

STEP 3

Improve the 3D scene and camera.

STEP 4

Improve walls, floors, windows and doors.

STEP 5

Create reusable furniture components.

STEP 6

Add room-specific furniture.

STEP 7

Add realistic materials.

STEP 8

Add realistic lighting and shadows.

STEP 9

Add stairs and balconies.

STEP 10

Add cutaway interior mode.

STEP 11

Add floor selector.

STEP 12

Add room selection information.

STEP 13

Add day/night mode.

STEP 14

Improve exterior mode.

STEP 15

Optimize performance.

STEP 16

Run the application.

STEP 17

Fix all TypeScript/runtime/build errors.

====================================================

31. IMPORTANT TECHNICAL RULE

====================================================

Use the EXISTING room coordinates and dimensions.

Do not hardcode one specific house.

The 3D renderer must work for different generated plans.

For example:

If user chooses:

2 bedrooms

then generate 2 bedrooms.

If user chooses:

4 bedrooms

then generate 4 bedrooms.

If user chooses:

2 floors

then generate 2 floors.

If user chooses:

balcony = false

then do not create a balcony.

If user chooses:

parking = 2 cars

then create appropriate parking.

The visualization must be DATA-DRIVEN.

====================================================

32. ACCEPTANCE TEST

====================================================

After implementation, test with this sample:

Plot:

40 × 60 ft

Floors:

2

House Type:

Modern

Bedrooms:

3

Bathrooms:

3

Living Room:

Yes

Dining:

Yes

Kitchen:

Open

Pooja Room:

Yes

Balcony:

Yes

Parking:

2 cars

Garden:

Yes

Style:

Modern

The resulting 3D model must contain:

- 3 furnished bedrooms

- Living room with sofas

- Dining table

- Modern kitchen

- 3 bathrooms

- Pooja room

- Staircase

- Balcony

- 2-car parking

- Garden

- Windows

- Doors

- Furniture

- Floor materials

- Wall materials

- Lighting

- Shadows

- Exterior elements

====================================================

33. FINAL REQUIREMENT

====================================================

Do not stop after making the code compile.

Actually open the application and inspect the 3D result.

Compare the visual result against the reference style.

If the result still looks like:

"white walls + empty rooms + simple boxes"

continue improving it.

The goal is a FINISHED ARCHITECTURAL VISUALIZATION, not merely a technically working Three.js scene.

Fix any errors you encounter.

Do not ask me to manually modify individual files unless absolutely necessary.

Make the changes directly in the existing project.

After completing the changes, report:

1. Files changed

2. Components created

3. Dependencies added

4. Features implemented

5. Any limitations

6. How to run the application

START BY INSPECTING THE EXISTING 3D VIEWER AND FIX IT.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://nextgen-home-view.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d1b3f334-1e2b-4bd9-9031-fcc6943c0e2f).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
